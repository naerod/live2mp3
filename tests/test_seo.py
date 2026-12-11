"""SEO de la vitrine : métadonnées, robots.txt, sitemap.xml."""
import pytest
from fastapi.testclient import TestClient

GEST = {"X-authentik-username": "mod", "X-authentik-groups": "live2mp3-gestionnaire"}


@pytest.fixture
def client(tmp_path, monkeypatch):
    from backend import catalogue, db, main, manifest, social
    monkeypatch.setattr(db, "DATA_DIR", tmp_path / "d")
    monkeypatch.setattr(db, "DB_PATH", tmp_path / "d" / "x.db")
    for mod in (manifest, main, catalogue, social):
        monkeypatch.setattr(mod, "PROJECTS_DIR", tmp_path)
    db.init_db()
    return TestClient(main.app)


def test_vitrine_metadonnees(client):
    html = client.get("/").text
    for needle in ('<html lang="fr"', "<title>", 'name="description"',
                   'property="og:title"', 'property="og:description"',
                   'name="viewport"', 'rel="canonical"'):
        assert needle in html, needle


def test_robots_prod_et_preprod(client, monkeypatch):
    monkeypatch.setenv("APP_ENV", "prod")
    r = client.get("/robots.txt").text
    assert "Disallow: /api/" in r and "Sitemap:" in r and "Disallow: /\n" not in r
    monkeypatch.setenv("APP_ENV", "preprod")
    assert client.get("/robots.txt").text == "User-agent: *\nDisallow: /\n"


def test_sitemap_suit_le_catalogue_public(client, monkeypatch):
    from backend import catalogue
    seen = {}

    def fake(sort="date_concert", include_drafts=False):
        seen["drafts"] = include_drafts
        return [{"slug": "muse-2026-01-01"}, {"slug": "a&b"}]
    monkeypatch.setattr(catalogue, "list_albums", fake)
    r = client.get("/sitemap.xml")
    assert r.headers["content-type"].startswith("application/xml")
    assert seen["drafts"] is False                       # jamais de brouillon
    assert "/album/muse-2026-01-01</loc>" in r.text
    assert "/album/a%26b</loc>" in r.text                 # encodé, XML valide


@pytest.fixture
def album_dir(tmp_path):
    """Album minimal (manifeste seul, sans ffmpeg) : la fiche ne lit que lui."""
    from backend.manifest import new_manifest
    project_dir = tmp_path / "twenty-one-pilots-2026-04-03"
    project_dir.mkdir(parents=True)
    album = {
        "artist": "Twenty One Pilots",
        "title": "The Clancy Tour · Breach — Live in Indianapolis",
        "date": "2026-04-03",
        "venue": "American Legion Mall, Indianapolis, IN",
    }
    tracks = [{"n": 1, "title": "Overcompensate", "start": 0.0, "end": 3.0},
              {"n": 2, "title": "Vignette", "start": 3.0, "end": 6.0}]
    new_manifest(album, tracks, target="audio_cd",
                 source_url="https://example.invalid/stream").save(project_dir / "manifest.yaml")
    return project_dir


def test_fiche_album_titre_et_description_serveur(client, album_dir):
    """La fiche d'un album doit porter son propre titre et sa description dans
    le HTML servi : c'étaient « live2mp3 » et le texte des icônes Material qui
    se retrouvaient dans les résultats Google."""
    html = client.get("/album/twenty-one-pilots-2026-04-03").text
    assert "Twenty One Pilots — American Legion Mall, Indianapolis, IN, 3 avril 2026" in html
    assert "<title>Twenty One Pilots" in html and "| live2mp3</title>" in html
    assert 'name="description"' in html and "Twenty One Pilots" in html.split('name="description"', 1)[1][:400]
    assert 'rel="canonical" href="https://live2mp3.naerod.com/album/' in html
    assert 'property="og:title"' in html and '"@type": "MusicEvent"' in html
    assert "__SEO_" not in html                       # tous les jetons remplacés


def test_fiche_album_inexistante_repond_404(client):
    """Avant, n'importe quelle URL d'album répondait 200 avec « Page
    introuvable » : Google indexait ces coquilles vides."""
    r = client.get("/album/album-qui-nexiste-pas")
    assert r.status_code == 404
    assert 'content="noindex' in r.text
    assert "<title>Page introuvable | live2mp3</title>" in r.text


def test_fiche_album_non_publiee_repond_404(client, album_dir):
    from backend.manifest import Manifest
    path = album_dir / "manifest.yaml"
    m = Manifest.load(path)
    m.data["published"] = False
    m.save(path)
    assert client.get("/album/twenty-one-pilots-2026-04-03").status_code == 404


def test_pages_pour_les_ia(client):
    r = client.get("/llms.txt")
    assert r.status_code == 200 and "# live2mp3" in r.text
    assert "/comment-ca-marche" in r.text
    assert client.get("/comment-ca-marche").status_code == 200
