"""État de préparation d'un brouillon, lu depuis le journal de progression."""
import fakeredis

from backend import progress


def test_prep_state(monkeypatch):
    r = fakeredis.FakeRedis(decode_responses=True)
    monkeypatch.setattr(progress, "_client", r)
    assert progress.prep_state("s") is None
    progress.publish("s", {"stage": "ai_markers", "status": "running",
                           "info": {"phase": "transcription", "pct": 44.9}})
    # Pas de signal de vie : thread perdu (redémarrage du conteneur).
    assert progress.prep_state("s")["state"] == "stalled"
    r.set("l2m:prepalive:s", "1")
    assert progress.prep_state("s") == {"state": "running", "stage": "ai_markers",
                                        "phase": "transcription", "pct": 44.9}
    progress.publish("s", {"stage": "ai_markers", "status": "done", "info": {}})
    assert progress.prep_state("s") is None
    progress.publish("s", {"stage": "error", "status": "error", "info": {"message": "x"}})
    assert progress.prep_state("s")["state"] == "error"
