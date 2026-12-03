import json
import subprocess

import pytest

from backend import linktool


def _probe(monkeypatch, info, url):
    monkeypatch.setattr(subprocess, "run", lambda *a, **k: subprocess.CompletedProcess(
        a, 0, stdout=json.dumps(info), stderr=""))
    return linktool.probe_url(url)


def test_fichier_unique_garde_le_lien_du_fichier(monkeypatch):
    url = "https://archive.org/details/item/Live%202020.mp4"
    info = {"extractor_key": "ArchiveOrg", "id": "item/Live 2020.mp4", "title": "Live",
            "duration": 60, "webpage_url": "https://archive.org/details/item"}
    assert _probe(monkeypatch, info, url)["webpage_url"] == url


def test_item_a_plusieurs_fichiers_refuse_avec_liens(monkeypatch):
    info = {"_type": "playlist", "extractor_key": "ArchiveOrg",
            "entries": [{"id": "item/a b.mp4"}, {"id": "item/c.mp4"}]}
    with pytest.raises(linktool.ProbeError, match="(?s)2 fichiers.*item/a%20b.mp4"):
        _probe(monkeypatch, info, "https://archive.org/details/item")


def test_item_a_un_seul_fichier_devient_ce_fichier(monkeypatch):
    info = {"_type": "playlist", "extractor_key": "ArchiveOrg",
            "entries": [{"id": "item/a.mp4", "extractor_key": "ArchiveOrg", "title": "A"}]}
    assert _probe(monkeypatch, info, "https://archive.org/details/item")["webpage_url"] \
        == "https://archive.org/details/item/a.mp4"
