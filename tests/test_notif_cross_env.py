"""Fin de rendu : notifiée dans les deux environnements (albums communs), le social non."""
import sqlite3


def test_fin_de_rendu_recopiee_dans_l_autre_environnement(tmp_path, monkeypatch):
    from backend import db, notifications
    social = tmp_path / ".l2m-social"
    for env in ("preprod", "prod"):
        d = social / env
        monkeypatch.setattr(db, "DATA_DIR", d)
        monkeypatch.setattr(db, "DB_PATH", d / "live2mp3.db")
        monkeypatch.setattr(db, "AVATARS_DIR", d / "avatars")
        db.init_db()
    # On tourne en « prod » (dernier init) ; la preprod est la voisine.
    monkeypatch.setattr(notifications, "PROJECTS_DIR", tmp_path)
    assert notifications.notify_video_done("a-slug", "naerod")
    for env in ("prod", "preprod"):
        rows = sqlite3.connect(social / env / "live2mp3.db").execute(
            "SELECT type, slug FROM notifications WHERE username='naerod'").fetchall()
        assert rows == [("video_done", "a-slug")], env
