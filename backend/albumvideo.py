"""Vidéo d'un album existant : rattacher un concert complet, ou redécouper.

Le fichier arrive par l'upload chunké de l'import (`/api/import/upload/*`,
jusqu'à 16 Go, reprise après coupure) ; cette route ne fait que le consommer
depuis le staging. Deux modes, choisis par le gestionnaire :

- `keep`  : les MP3 ne bougent pas. La vidéo est rangée à part
  (`source/video_attached<ext>`, clé `source.video_attached` du manifest) et
  ré-encodée **en entier** en MP4 concert complet par la file de rendu. Elle
  n'a aucun lien avec les timecodes des pistes : l'audio de l'album peut venir
  d'une autre captation.
- `recut` : la vidéo devient le nouveau master. Les coupes existantes sont
  supprimées (titres conservés), l'audio est ré-extrait et le front enchaîne
  sur la préparation (détection IA) puis l'éditeur, comme pour un import neuf.
  Le rendu qui suit est forcé (album publié → `republish`), donc les MP3 sont
  refaits depuis la nouvelle source.

⚠️ Volume partagé prod/preprod : un environnement n'écrit que les albums qu'il
possède (`covers.owns_shared_files`). Sans ce garde-fou, un essai en preprod
remplacerait le master d'un album de prod.
"""
from __future__ import annotations

import logging
import shutil
from pathlib import Path

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel

from . import import_album as imp
from . import progress, renderqueue
from .auth import require_gestionnaire
from .covers import owns_shared_files
from .db import get_conn
from .manifest import PROJECTS_DIR, Manifest
from .pipeline import download
from .manifest import sanitize_filename
from .pipeline.render import is_external, video_filename

EXTRAS_DIR = "video-extras"

log = logging.getLogger(__name__)
router = APIRouter()

ATTACHED_STEM = "video_attached"


class AlbumVideoIn(BaseModel):
    token: str    # staging de l'upload chunké
    file: str     # nom du fichier déposé dans le staging
    mode: str     # "keep" | "recut" | "extra"
    label: str = ""  # "extra" : nom de la vidéo bonus (ex. « Q&A »)


def _staged_video(token: str, name: str) -> Path:
    staging = imp._staging(token)
    src = staging / "files" / Path(name).name
    if not src.is_file():
        raise HTTPException(400, "fichier absent du dépôt")
    if src.suffix.lower() not in imp.VIDEO_EXT:
        raise HTTPException(400, "format vidéo attendu (MP4, MOV, MKV, WebM, M4V)")
    return src


def _drop_auto_thumbnails(slug: str) -> None:
    """La miniature automatique est une image de l'ANCIENNE vidéo : on la retire
    pour qu'elle soit régénérée depuis la nouvelle. Les miniatures proposées à
    la main restent."""
    with get_conn() as conn:
        conn.execute("DELETE FROM covers WHERE slug=? AND kind='thumbnail' AND auto=1",
                     (slug,))


def _attach(project_dir: Path, m: Manifest, src: Path) -> None:
    source_dir = project_dir / "source"
    source_dir.mkdir(parents=True, exist_ok=True)
    for old in source_dir.glob(f"{ATTACHED_STEM}.*"):
        old.unlink(missing_ok=True)
    dest = source_dir / f"{ATTACHED_STEM}{src.suffix.lower()}"
    shutil.move(str(src), str(dest))
    m.data.setdefault("source", {})["video_attached"] = f"source/{dest.name}"
    m.set_state("video", "pending")
    # Changement technique, pas une édition du contenu (cf. claude/CLAUDE.md).
    m.save(touch=False)


def _add_extra(project_dir: Path, m: Manifest, src: Path, label: str) -> None:
    """Vidéo bonus (Q&A, coulisses…) : rangée telle quelle à côté du concert,
    sans ré-encodage ni lien avec les pistes. Nom = celui du concert + label,
    pour que Jellyfin l'affiche comme un clip voisin (sync-media.sh monte
    build/video-extras comme build/video-full).
    shortcut: le nom est figé à l'ajout (pas renommé si l'artiste/titre change).
    """
    import subprocess
    stem = Path(video_filename(m, project_dir.name)).stem
    dest_dir = project_dir / "build" / EXTRAS_DIR
    dest_dir.mkdir(parents=True, exist_ok=True)
    dest = dest_dir / f"{stem} - {sanitize_filename(label)}.mp4"
    if dest.exists():
        raise HTTPException(409, "une vidéo bonus porte déjà ce nom")
    if src.suffix.lower() == ".mp4":
        shutil.move(str(src), str(dest))
    else:
        # Image copiée telle quelle (MKV/MOV → MP4), son converti en AAC (le PCM
        # des exports DaVinci n'entre pas dans un MP4). Lisible par le navigateur
        # si la vidéo est en H.264/H.265 (cas courant).
        r = subprocess.run(["ffmpeg", "-nostdin", "-y", "-i", str(src), "-map", "0:v:0", "-map", "0:a?",
                            "-c:v", "copy", "-c:a", "aac", "-b:a", "256k",
                            "-movflags", "+faststart", str(dest)],
                           capture_output=True)
        if r.returncode:
            dest.unlink(missing_ok=True)
            raise HTTPException(400, "conversion en MP4 impossible : envoyez un MP4")
    m.data.setdefault("video_extras", []).append({"label": label, "file": dest.name})
    m.save(touch=False)


def extras(m: Manifest) -> list[dict]:
    return [e for e in m.data.get("video_extras") or [] if isinstance(e, dict)]


def extra_file(slug: str, i: int) -> Path:
    mpath = PROJECTS_DIR / slug / "manifest.yaml"
    ex = extras(Manifest.load(mpath)) if mpath.exists() else []
    if not 0 <= i < len(ex):
        raise HTTPException(404, "vidéo bonus introuvable")
    f = PROJECTS_DIR / slug / "build" / EXTRAS_DIR / Path(ex[i]["file"]).name
    if not f.is_file():
        raise HTTPException(404, "vidéo bonus introuvable")
    return f


@router.delete("/api/albums/{slug}/extras/{i}")
def delete_extra(slug: str, i: int, identity: dict = Depends(require_gestionnaire)) -> dict:
    mpath = PROJECTS_DIR / slug / "manifest.yaml"
    if not mpath.exists():
        raise HTTPException(404, "album introuvable")
    m = Manifest.load(mpath)
    if not owns_shared_files(m.data):
        raise HTTPException(409, "album géré par l'autre environnement")
    f = extra_file(slug, i)
    f.unlink(missing_ok=True)
    m.data["video_extras"] = [e for k, e in enumerate(extras(m)) if k != i]
    m.save(touch=False)
    from . import jellyfin
    jellyfin.trigger_sync()  # sync-media.sh retire le lien mort
    return {"ok": True}


def _recut(project_dir: Path, m: Manifest, src: Path) -> None:
    source = m.data.setdefault("source", {})
    master = project_dir / (source.get("master_mkv") or "source/master.mkv")
    master.parent.mkdir(parents=True, exist_ok=True)
    shutil.move(str(src), str(master))
    source["master_mkv"] = str(master.relative_to(project_dir))
    source["media"] = "video"
    # La vidéo rattachée et l'ancien master audio n'ont plus d'objet : le son
    # vient désormais du nouveau master.
    for key in ("video_attached", "master_audio"):
        rel = source.pop(key, None)
        if rel:
            (project_dir / rel).unlink(missing_ok=True)
    wav = project_dir / (source.get("master_wav") or "source/master.wav")
    source["master_wav"] = str(wav.relative_to(project_dir))
    download.extract_wav(master, wav)
    source["duration"] = download._wav_seconds(wav)
    _reset_cuts(m, master.parent, download_done=True)


def _reset_cuts(m: Manifest, source_dir: Path, *, download_done: bool) -> None:
    """Nouvelle source : coupes effacées (titres gardés), dérivés de l'ancien
    audio supprimés, étapes remises à zéro pour que la préparation les refasse."""
    # Dérivés de l'ancien audio : régénérés par la préparation.
    for name in ("preview.mp3", "waveform.dat"):
        (source_dir / name).unlink(missing_ok=True)
    for t in m.tracks:
        t.pop("start", None)
        t.pop("end", None)
        t["locked"] = False
    m.data["auto_setlist"] = False
    m.data["rerender_pending"] = True   # force le rendu (cf. main.start_render)
    m.set_state("download", "done" if download_done else "pending")
    for stage in ("waveform", "ai_markers", "render", "tags", "artwork", "disc", "video"):
        m.set_state(stage, "pending")
    m.save(touch=True)   # nouvelle source choisie par un humain


class ReplaceSourceIn(BaseModel):
    url: str


@router.post("/api/albums/{slug}/replace-source")
def replace_source(slug: str, payload: ReplaceSourceIn,
                   identity: dict = Depends(require_gestionnaire)) -> dict:
    """Refait l'album depuis un nouveau lien (meilleure qualité, import raté,
    nouvelle version) : même album, mêmes titres, nouvelle source. Le front
    enchaîne sur /app#slug (téléchargement, préparation, éditeur). Les MP3 et
    le MP4 actuels restent en place jusqu'à la validation de l'éditeur."""
    try:
        url = download.ensure_http_url(payload.url)
    except ValueError as e:
        raise HTTPException(400, str(e))
    project_dir = PROJECTS_DIR / slug
    mpath = project_dir / "manifest.yaml"
    if not mpath.exists():
        raise HTTPException(404, "album introuvable")
    m = Manifest.load(mpath)
    if not owns_shared_files(m.data):
        raise HTTPException(409, "cet album appartient à l'autre environnement "
                                 "(prod ou preprod) : faites la mise à jour depuis celui-ci")
    if renderqueue.active_kind(slug):
        raise HTTPException(409, "un rendu est déjà en cours pour cet album")
    if progress.prep_alive(slug):
        # Préparation déjà en cours (2e clic, brouillon rouvert) : ne rien effacer
        # sous ses pieds, le front se contente de la suivre.
        return {"ok": True, "slug": slug, "already_running": True}
    source = m.data.setdefault("source", {})
    if source.get("clips") or any(is_external(t) for t in m.tracks):
        raise HTTPException(409, "cet album est une compilation de liens ou contient "
                                 "des pistes ajoutées : mise à jour impossible")
    for key in ("master_mkv", "master_wav", "video_attached"):
        rel = source.get(key)
        if rel:
            (project_dir / rel).unlink(missing_ok=True)
    for old in (project_dir / "source").glob("master_audio.*"):
        old.unlink(missing_ok=True)
    source.pop("master_audio", None)
    source.pop("video_attached", None)
    source.update({"url": url, "media": "video",
                   "master_mkv": source.get("master_mkv") or "source/master.mkv",
                   "master_wav": source.get("master_wav") or "source/master.wav"})
    _drop_auto_thumbnails(slug)
    _reset_cuts(m, project_dir / "source", download_done=False)
    return {"ok": True, "slug": slug}


@router.post("/api/albums/{slug}/video")
def album_video(slug: str, payload: AlbumVideoIn,
                identity: dict = Depends(require_gestionnaire)) -> dict:
    if payload.mode not in ("keep", "recut", "extra"):
        raise HTTPException(400, "mode inconnu (keep, recut ou extra)")
    label = payload.label.strip()[:60]
    if payload.mode == "extra" and not sanitize_filename(label):
        raise HTTPException(400, "nom de la vidéo bonus requis")
    project_dir = PROJECTS_DIR / slug
    mpath = project_dir / "manifest.yaml"
    if not mpath.exists():
        raise HTTPException(404, "album introuvable")
    m = Manifest.load(mpath)
    if not owns_shared_files(m.data):
        raise HTTPException(409, "album géré par l'autre environnement : "
                                 "importez la vidéo depuis celui-ci")
    if payload.mode == "extra":
        _add_extra(project_dir, m, _staged_video(payload.token, payload.file), label)
        shutil.rmtree(imp._staging(payload.token), ignore_errors=True)
        from . import jellyfin
        jellyfin.trigger_sync()
        return {"ok": True, "slug": slug, "mode": "extra"}
    if renderqueue.active_kind(slug):
        raise HTTPException(409, "un rendu est déjà en cours pour cet album")
    if payload.mode == "recut" and any(is_external(t) for t in m.tracks):
        raise HTTPException(409, "cet album contient des pistes ajoutées depuis un "
                                 "lien : le redécoupage n'est pas possible")
    src = _staged_video(payload.token, payload.file)

    _drop_auto_thumbnails(slug)
    if payload.mode == "keep":
        _attach(project_dir, m, src)
        renderqueue.enqueue_video(slug, republish=True,
                                  requested_by=identity.get("username", ""))
    else:
        try:
            _recut(project_dir, m, src)
        except Exception as exc:
            log.exception("redécoupage de %s impossible", slug)
            raise HTTPException(500, f"extraction de l'audio impossible : {exc}")
    shutil.rmtree(imp._staging(payload.token), ignore_errors=True)
    # `recut` : le front enchaîne sur /app#slug (préparation puis éditeur).
    return {"ok": True, "slug": slug, "mode": payload.mode}
