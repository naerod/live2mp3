from backend.pipeline.download import geo_proxy_args


def test_bbc_passe_par_le_proxy_uk():
    assert geo_proxy_args("https://www.bbc.co.uk/iplayer/episode/m003514y/x")[0] == "--proxy"
    assert geo_proxy_args("https://bbc.co.uk/x")


def test_autres_liens_en_direct():
    assert geo_proxy_args("https://www.youtube.com/watch?v=bbc.co.uk") == []
    assert geo_proxy_args("https://evilbbc.co.uk/") == []
