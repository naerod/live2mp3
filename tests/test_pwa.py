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


def test_reorder_ignore_slugs_dupliques(monkeypatch):
    # L'interface peut envoyer deux fois le même album (audio + vidéo) : un seul job par album en file.
    from backend import renderqueue
    ids = [renderqueue.job_id("a", renderqueue.KIND_RENDER), renderqueue.job_id("b", renderqueue.KIND_RENDER)]
    pushed = []

    class Pipe:
        def lrem(self, *a): pass
        def rpush(self, key, jid): pushed.append(jid)
        def execute(self): pass

    class Q:
        job_ids = ids
        key = "k"

    monkeypatch.setattr(renderqueue, "queue", lambda: Q())
    monkeypatch.setattr(renderqueue, "rq_conn", lambda: type("C", (), {"pipeline": lambda self: Pipe()})())
    assert renderqueue.reorder(["b", "a", "b"]) == ["b", "a"] and pushed == [ids[1], ids[0]]


def test_umami_loader_par_env(monkeypatch):
    # L'id Umami vient de l'environnement, jamais du HTML (promotion prod sans conflit).
    import backend.main as m
    c = TestClient(m.app)
    monkeypatch.setattr(m, "APP_ENV", "prod")
    assert "26576793" in c.get("/umami.js").text
    monkeypatch.setattr(m, "APP_ENV", "preprod")
    assert "d1359ac2" in c.get("/umami.js").text
    monkeypatch.setenv("UMAMI_WEBSITE_ID", "x-1")
    assert "x-1" in c.get("/umami.js").text
    for p in FRONTEND.glob("*.html"):
        assert "data-website-id" not in p.read_text(encoding="utf-8"), p.name
