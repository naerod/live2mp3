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

from pathlib import Path

import requests
import yaml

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
def _auth() -> dict:
    # Jellyfin 12 n'accepte plus X-Emby-Token (401) ; ce format marche aussi en 10.x.
    return {"Authorization": f'MediaBrowser Token="{JELLYFIN_API_KEY}"'}


_SYNC_TRIGGER = PROJECTS_DIR / ".sync-trigger"


def sync_video_meta(slug: str | None = None) -> None:
    """Année et date de chaque concert vidéo (bibliothèque Clips), via l'API.

    Sans ça, Jellyfin n'a aucune année : il ne reconnaît pas « (2026-09-05) »
    dans le nom de fichier et n'en trouvait une que si le titre contenait
    « 2025 ». Un NFO `<musicvideo>` n'est pas lu par Jellyfin 10.11.11 sur ces
    clips (vérifié le 2026-11-23) : on écrit donc les champs comme le fait
    l'éditeur de métadonnées. Un clip pas encore scanné est rattrapé au
    prochain appel. Best-effort : ne lève jamais.
    """
    if not JELLYFIN_API_KEY:
        return
    h = _auth()
    try:
        items = requests.get(f"{JELLYFIN_URL}/Items", headers=h, timeout=_TIMEOUT, params={
            "Recursive": "true", "IncludeItemTypes": "MusicVideo",
            "Fields": "Path,PremiereDate"}).json().get("Items", [])
        by_name = {Path(i.get("Path") or "").name: i for i in items}
        user = requests.get(f"{JELLYFIN_URL}/Users", headers=h, timeout=_TIMEOUT).json()[0]["Id"]
    except Exception as exc:
        log.warning("Jellyfin injoignable pour les dates des clips : %s", exc)
        return
    dirs = [PROJECTS_DIR / slug / "build"] if slug else sorted(PROJECTS_DIR.glob("*/build"))
    for build in dirs:
        try:
            album = (yaml.safe_load((build.parent / "manifest.yaml").read_text(encoding="utf-8"))
                     or {}).get("album") or {}
            date = str(album.get("date") or "")
            if not date[:4].isdigit():
                continue
            premiere = f"{date[:10] if len(date) >= 10 else date[:4] + '-01-01'}T00:00:00.0000000Z"
            for f in [*build.glob("video-full/*.mp4"), *build.glob("video-extras/*.mp4")]:
                it = by_name.get(f.name)
                if not it or (it.get("PremiereDate") or "")[:10] == premiere[:10]:
                    continue
                full = requests.get(f"{JELLYFIN_URL}/Users/{user}/Items/{it['Id']}",
                                    headers=h, timeout=_TIMEOUT).json()
                full.update(ProductionYear=int(date[:4]), PremiereDate=premiere)
                requests.post(f"{JELLYFIN_URL}/Items/{it['Id']}", json=full, headers=h,
                              timeout=_TIMEOUT).raise_for_status()
        except Exception as exc:
            log.warning("date Jellyfin de %s impossible : %s", build.parent.name, exc)


def trigger_sync() -> bool:
    """Réveille `sync-media.sh` tout de suite (publication/dépublication).

    Best-effort, comme le reste de ce module : un déclenchement raté n'est
    pas grave, le cron */10 min reste le filet de sécurité.
    """
    sync_video_meta()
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
            headers=_auth(),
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
        headers=_auth(),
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
    sync_video_meta(slug)  # année/date à jour côté Clips (date modifiée)
    if not JELLYFIN_API_KEY:
        return False
    try:
        item_id = _find_album_id(slug)
        if not item_id:
            return False
        headers = _auth()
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
