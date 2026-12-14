"""Niveaux d'accès communs (2026-12-14)."""
from backend import auth


def test_gestionnaire_commun_est_gestionnaire():
    assert auth._is_gestionnaire({"gestionnaire"})
    assert not auth._is_gestionnaire({"famille"})


def test_video_famille_premium_gestionnaire():
    for g in ("famille", "premium", "gestionnaire", "live2mp3-gestionnaire"):
        assert auth.can_video({g}), g
    assert not auth.can_video(set())
    assert not auth.can_video({"live2mp3-user"})
