"""Rafraîchissement de la bibliothèque Jellyfin après un re-rendu.

Sur CT110, `sync-media.sh` (cron) monte les albums publiés dans Jellyfin via
des symlinks vers `build/audio`/`build/video-full` et ne déclenche un scan que
lorsqu'un symlink apparaît ou disparaît (publication/dépublication). Un
re-rendu de contenu à l'intérieur d'un dossier déjà monté (ré-édition d'un
album déjà publié) n'est donc jamais détecté sans appel explicite.

Configuration par variables d'environnement (réseau Docker `apps_web`,
live2mp3-app et jellyfin sont déjà colocalisés) :
- `JELLYFIN_URL` : défaut `http://jellyfin:8096` ;
- `JELLYFIN_API_KEY` : clé d'API Jellyfin (même clé que sync-media.sh,
  `/opt/apps/jellyfin/apikey` sur CT110).

Sans clé, `refresh_library()` est un no-op silencieux (best-effort, comme
`notifications.announce_post`) : ne doit jamais faire échouer un rendu.
"""
from __future__ import annotations

import logging
import os

import requests
import yaml
from xml.sax.saxutils import escape

from .manifest import PROJECTS_DIR

JELLYFIN_URL = os.environ.get("JELLYFIN_URL", "http://jellyfin:8096").rstrip("/")
JELLYFIN_API_KEY = os.environ.get("JELLYFIN_API_KEY", "").strip()

_TIMEOUT = 10
log = logging.getLogger(__name__)

# `PROJECTS_DIR` est le bind-mount hôte partagé avec CT110 (host)
# `/opt/data/live2mp3/projects` : toucher ce fichier y est immédiatement visible.
# Un service systemd (`jellyfin-sync.path`/`.service`, hors dépôt) surveille son
# mtime et relance `sync-media.sh` dès qu'il change, au lieu d'attendre le
# prochain passage du cron (jusqu'à 10 min).
_SYNC_TRIGGER = PROJECTS_DIR / ".sync-trigger"


def write_nfos(slug: str | None = None) -> None:
    """NFO `<musicvideo>` à côté du MP4 concert-complet (bibliothèque Clips).

    Sans NFO, Jellyfin n'a aucune année : il ne reconnaît pas « (2026-09-05) »
    dans le nom de fichier et n'en trouvait une que si le titre contenait
    « 2025 ». sync-media.sh expose tout fichier de build/video-full.
    Réécrit seulement si le contenu change. Best-effort : ne lève jamais.
    """
    dirs = [PROJECTS_DIR / slug / "build" / "video-full"] if slug else \
        sorted(PROJECTS_DIR.glob("*/build/video-full"))
    for vfdir in dirs:
        try:
            mp4s = sorted(vfdir.glob("*.mp4")) if vfdir.exists() else []
            if not mp4s:
                continue
            album = (yaml.safe_load((vfdir.parent.parent / "manifest.yaml").read_text(encoding="utf-8")) or {}).get("album") or {}
            date = str(album.get("date") or "")[:10]
            tags = [f"  <artist>{escape(str(album['artist']))}</artist>" if album.get("artist") else "",
                    f"  <year>{date[:4]}</year>" if date[:4].isdigit() else "",
                    f"  <premiered>{date}</premiered>" if len(date) == 10 else ""]
            xml = "<?xml version=\"1.0\" encoding=\"utf-8\"?>\n<musicvideo>\n" + \
                "".join(t + "\n" for t in tags if t) + "</musicvideo>\n"
            nfo = mp4s[0].with_suffix(".nfo")
            if not nfo.exists() or nfo.read_text(encoding="utf-8") != xml:
                nfo.write_text(xml, encoding="utf-8")
        except Exception as exc:
            log.warning("NFO Jellyfin de %s impossible : %s", vfdir, exc)


def trigger_sync() -> bool:
    """Réveille `sync-media.sh` tout de suite (publication/dépublication).

    Best-effort, comme le reste de ce module : un déclenchement raté n'est
    pas grave, le cron */10 min reste le filet de sécurité.
    """
    write_nfos()
    try:
        _SYNC_TRIGGER.touch()
        return True
    except OSError:
        return False


def refresh_library() -> bool:
    """Déclenche un scan Jellyfin. Best-effort : ne lève jamais."""
    if not JELLYFIN_API_KEY:
        return False
    try:
        r = requests.post(
            f"{JELLYFIN_URL}/Library/Refresh",
            headers={"X-Emby-Token": JELLYFIN_API_KEY},
            timeout=_TIMEOUT,
        )
        return r.status_code < 400
    except requests.RequestException:
        return False


def _find_album_id(slug: str) -> str | None:
    """Retourne l'Id Jellyfin de l'album monté sous `.../musique/<slug>`."""
    r = requests.get(
        f"{JELLYFIN_URL}/Items",
        params={
            "Recursive": "true",
            "IncludeItemTypes": "MusicAlbum",
            "Fields": "Path",
        },
        headers={"X-Emby-Token": JELLYFIN_API_KEY},
        timeout=_TIMEOUT,
    )
    r.raise_for_status()
    suffix = f"/musique/{slug}"
    for item in r.json().get("Items", []):
        path = item.get("Path") or ""
        if path.rstrip("/").endswith(suffix):
            return item.get("Id")
    return None


def refresh_album(slug: str, replace_metadata: bool = False) -> bool:
    """Force Jellyfin à re-scanner un album ET à ré-extraire ses images.

    Un `Library/Refresh` ordinaire ne ré-extrait pas l'art déjà en cache : sur
    une simple mise à jour de pochette (contenu inchangé par ailleurs) l'image
    reste figée côté serveur, donc côté Finamp. On cible l'album par son
    chemin et on impose `ReplaceAllImages` + `FullRefresh` (récursif pour
    couvrir les pistes, utile aux albums à pochette par piste).

    `replace_metadata=True` est INDISPENSABLE quand ce sont les métadonnées
    *textuelles* qui changent (titre d'album, artiste, titres de pistes) :
    avec `ReplaceAllMetadata=false`, Jellyfin re-scanne les fichiers mais
    conserve le nom déjà en base — l'album gardait son ancien titre dans
    Finamp indéfiniment (incident 2026-09-19). Les données utilisateur
    (favoris, écoutes) ne sont pas touchées : elles ne font pas partie des
    métadonnées d'item.

    **Mais `ReplaceAllMetadata=true` efface au passage l'artiste et l'année de
    l'item album**, qui ne viennent d'aucun fichier : Jellyfin les *dérive* des
    pistes. L'album repassait donc « Unknown Artist » dans Finamp. On enchaîne
    pour cette raison un second refresh non destructif, qui reconstruit ces
    champs dérivés sans toucher au nom déjà corrigé par le premier.

    Best-effort : ne lève jamais. Retourne False si pas de clé, album
    introuvable ou erreur réseau.
    """
    write_nfos(slug)  # date/artiste à jour côté Clips (titre/date modifiés)
    if not JELLYFIN_API_KEY:
        return False
    try:
        item_id = _find_album_id(slug)
        if not item_id:
            return False
        headers = {"X-Emby-Token": JELLYFIN_API_KEY}
        r = requests.post(
            f"{JELLYFIN_URL}/Items/{item_id}/Refresh",
            params={
                "MetadataRefreshMode": "FullRefresh",
                "ImageRefreshMode": "FullRefresh",
                "ReplaceAllImages": "true",
                "ReplaceAllMetadata": "true" if replace_metadata else "false",
                "Recursive": "true",
            },
            headers=headers,
            timeout=_TIMEOUT,
        )
        if not replace_metadata or r.status_code >= 400:
            return r.status_code < 400
        # Second passage : restaure artiste/année dérivés des pistes, effacés
        # par le `ReplaceAllMetadata` ci-dessus. Le nom, lui, reste corrigé.
        r2 = requests.post(
            f"{JELLYFIN_URL}/Items/{item_id}/Refresh",
            params={
                "MetadataRefreshMode": "FullRefresh",
                "ImageRefreshMode": "None",
                "ReplaceAllMetadata": "false",
                "Recursive": "true",
            },
            headers=headers,
            timeout=_TIMEOUT,
        )
        return r2.status_code < 400
    except requests.RequestException:
        return False
