"""Année/date des concerts vidéo écrites dans Jellyfin (bibliothèque Clips)."""
import yaml

from backend import jellyfin


class _Resp:
    def __init__(self, data):
        self.data = data

    def json(self):
        return self.data

    def raise_for_status(self):
        pass


def test_sync_video_meta_ecrit_annee_et_date(tmp_path, monkeypatch):
    vf = tmp_path / "plk" / "build" / "video-full"
    vf.mkdir(parents=True)
    (vf / "PLK - Live (2026-09-05).mp4").write_bytes(b"")
    (tmp_path / "plk" / "manifest.yaml").write_text(
        yaml.safe_dump({"album": {"artist": "PLK", "date": "2026-09-05"}}))
    posted = []
    items = [{"Id": "a1", "Path": "/media/clips/PLK - Live (2026-09-05).mp4"},
             {"Id": "b2", "Path": "/media/clips/Autre.mp4"}]

    def get(url, **kw):
        if url.endswith("/Items"):
            return _Resp({"Items": items})
        if url.endswith("/Users"):
            return _Resp([{"Id": "u"}])
        return _Resp({"Id": "a1", "Name": "PLK - Live (2026-09-05)"})

    monkeypatch.setattr(jellyfin, "PROJECTS_DIR", tmp_path)
    monkeypatch.setattr(jellyfin, "JELLYFIN_API_KEY", "k")
    monkeypatch.setattr(jellyfin.requests, "get", get)
    monkeypatch.setattr(jellyfin.requests, "post",
                        lambda url, json, **kw: posted.append((url, json)) or _Resp({}))
    jellyfin.sync_video_meta()
    assert len(posted) == 1 and posted[0][0].endswith("/Items/a1")
    assert posted[0][1]["ProductionYear"] == 2026
    assert posted[0][1]["PremiereDate"].startswith("2026-09-05")
    assert posted[0][1]["Name"] == "PLK - Live (2026-09-05)"  # le reste est conservé
    # Déjà à jour → aucune écriture.
    items[0]["PremiereDate"] = "2026-09-05T00:00:00.0000000Z"
    posted.clear()
    jellyfin.sync_video_meta()
    assert posted == []
