from pathlib import Path

from backend.pipeline import render


def _cmd(monkeypatch, **kw):
    seen = {}
    monkeypatch.setattr(render, "_run", lambda cmd, *a, **k: seen.update(cmd=cmd))
    render.render_video(Path("m.mkv"), 10.0, 110.0, Path("/tmp/x/out.mp4.part"), **kw)
    return seen["cmd"]


def test_sans_fondu_aucun_filtre(monkeypatch):
    cmd = _cmd(monkeypatch)
    assert "-vf" not in cmd and "-af" not in cmd


def test_fondus_image_et_son(monkeypatch):
    cmd = _cmd(monkeypatch, fade_in=3, fade_out=5)
    assert cmd[cmd.index("-vf") + 1] == "fade=t=in:st=0:d=3.000,fade=t=out:st=95.000:d=5.000"
    assert cmd[cmd.index("-af") + 1] == "afade=t=in:st=0:d=3.000,afade=t=out:st=95.000:d=5.000"


def test_fondu_borne_a_la_moitie_de_la_duree(monkeypatch):
    cmd = _cmd(monkeypatch, fade_out=999)
    assert "d=50.000" in cmd[cmd.index("-af") + 1]
