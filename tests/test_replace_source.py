import pytest
from fastapi import HTTPException

from backend import albumvideo
from backend.manifest import Manifest


@pytest.fixture
def album(tmp_path, monkeypatch):
    monkeypatch.setattr(albumvideo, "PROJECTS_DIR", tmp_path)
    monkeypatch.setattr(albumvideo, "owns_shared_files", lambda d: True)
    monkeypatch.setattr(albumvideo.renderqueue, "active_kind", lambda s: None)
    monkeypatch.setattr(albumvideo, "_drop_auto_thumbnails", lambda s: None)
    d = tmp_path / "x"
    (d / "source").mkdir(parents=True)
    (d / "source" / "master.wav").write_bytes(b"old")
    (d / "source" / "preview.mp3").write_bytes(b"old")
    m = Manifest.__new__(Manifest)
    m.data = {"target": "data_disc", "album": {"artist": "A", "title": "T"}, "source": {
        "url": "https://old", "media": "video", "master_wav": "source/master.wav"},
        "tracks": [{"n": 1, "title": "Un", "start": 1.0, "end": 9.0, "locked": True}]}
    m.path = d / "manifest.yaml"
    m.save(touch=False)
    return d


def test_remplace_la_source_et_efface_les_coupes(album):
    albumvideo.replace_source("x", albumvideo.ReplaceSourceIn(url="https://new/v"), {})
    m = Manifest.load(album / "manifest.yaml")
    assert m.data["source"]["url"] == "https://new/v"
    assert m.state("download") == "pending" and m.data["rerender_pending"]
    t = m.tracks[0]
    assert t["title"] == "Un" and "start" not in t and not t["locked"]
    assert not (album / "source" / "master.wav").exists()
    assert not (album / "source" / "preview.mp3").exists()


def test_refuse_un_lien_invalide(album):
    with pytest.raises(HTTPException) as e:
        albumvideo.replace_source("x", albumvideo.ReplaceSourceIn(url="--exec=x"), {})
    assert e.value.status_code == 400


def test_refuse_une_compilation_de_liens(album):
    m = Manifest.load(album / "manifest.yaml")
    m.data["source"]["clips"] = [{"url": "https://a"}]
    m.save(touch=False)
    with pytest.raises(HTTPException) as e:
        albumvideo.replace_source("x", albumvideo.ReplaceSourceIn(url="https://b"), {})
    assert e.value.status_code == 409
