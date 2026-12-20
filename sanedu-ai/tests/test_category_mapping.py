import pytest

from category_mapping import (
    BAKAT_CODES,
    MINAT_CODES,
    describe,
    get_bab_name,
    get_domain,
    split_scores,
    unmapped_codes,
)


def test_jumlah_kode():
    assert len(BAKAT_CODES) == 9
    assert len(MINAT_CODES) == 6


def test_logic_ke_matematika_logic():
    assert get_bab_name("LOG") == "Matematika Logic"
    assert get_domain("log") == "bakat"


def test_mus_sementara_ke_linguistik():
    # keputusan tim 18 Des 2026 (mapping DS), menunggu konfirmasi Sanedu
    assert get_bab_name("MUS") == "Linguistik"
    assert describe("MUS")["mapped"] is True
    assert unmapped_codes() == []

def test_split_scores():
    scores = {c: 1 for c in BAKAT_CODES + MINAT_CODES}
    out = split_scores(scores)
    assert set(out["bakat"]) == set(BAKAT_CODES)
    assert set(out["minat"]) == set(MINAT_CODES)


def test_kode_asing_ditolak():
    with pytest.raises(KeyError):
        split_scores({"XYZ": 3})
