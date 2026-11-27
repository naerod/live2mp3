"""PWA : manifeste et service worker servis à la racine, icônes présentes."""
import json

from fastapi.testclient import TestClient

from backend.main import FRONTEND, app


def test_manifest_et_sw():
    c = TestClient(app)
    m = c.get("/manifest.webmanifest")
    assert m.status_code == 200 and m.headers["content-type"].startswith("application/manifest+json")
    for icon in json.loads(m.text)["icons"]:
        assert (FRONTEND / icon["src"].removeprefix("/static/")).exists(), icon["src"]
    sw = c.get("/sw.js")
    assert sw.status_code == 200 and sw.headers["service-worker-allowed"] == "/"


def test_jellyfin_auth_format_12x(monkeypatch):
    # Jellyfin 12 refuse X-Emby-Token : on envoie « Authorization: MediaBrowser Token="…" ».
    from backend import jellyfin
    monkeypatch.setattr(jellyfin, "JELLYFIN_API_KEY", "abc")
    assert jellyfin._auth() == {"Authorization": 'MediaBrowser Token="abc"'}
