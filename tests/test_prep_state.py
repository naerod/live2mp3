"""État de préparation d'un brouillon, lu depuis le journal de progression."""
import fakeredis

from backend import progress


def test_prep_state(monkeypatch):
    monkeypatch.setattr(progress, "_client", fakeredis.FakeRedis(decode_responses=True))
    assert progress.prep_state("s") is None
    progress.publish("s", {"stage": "ai_markers", "status": "running",
                           "info": {"phase": "transcription", "pct": 44.9}, "ts": 1000})
    st = progress.prep_state("s", now=1100)
    assert st == {"state": "running", "stage": "ai_markers", "phase": "transcription", "pct": 44.9}
    # Thread perdu (redémarrage du conteneur) : plus d'évènement depuis 10 min.
    assert progress.prep_state("s", now=1000 + progress.PREP_STALE_S + 1)["state"] == "stalled"
    progress.publish("s", {"stage": "ai_markers", "status": "done", "info": {}, "ts": 1200})
    assert progress.prep_state("s", now=1200) is None
    progress.publish("s", {"stage": "error", "status": "error", "info": {"message": "x"}})
    assert progress.prep_state("s")["state"] == "error"
