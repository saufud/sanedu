"""Tes data DS asli butuh SANEDU_DS_OUTPUTS atau repo sanedu-ds di sebelah sanedu-ai."""

import json
import os
from itertools import product
from pathlib import Path

import pytest

from category_mapping import BAKAT_CODES, MINAT_CODES
from major_mapping import (
    BAKAT_BAB,
    MINAT_BAB,
    STATUS_BELUM_ADA_BAB,
    STATUS_OK,
    MajorIndex,
    make_mapping_id,
    normalize_bakat,
    normalize_minat,
    recommend,
    recommend_all,
    recommend_from_ds_record,
    recommend_from_scores,
    top_with_ties,
)


def _fake_mapping(per_combo=2, interest_social="Social"):
    recs, n = [], 0
    for m, b in product(MINAT_BAB, BAKAT_BAB):
        interest = interest_social if m == "Social" else m
        mid = make_mapping_id(m, b)
        for i in range(1, per_combo + 1):
            n += 1
            recs.append({
                "recommendation_id": f"REC_{n:04d}",
                "mapping_id": mid,
                "interest_category": interest,
                "talent_category": b,
                "major_name_raw": f"Jurusan {mid} #{i}",
                "recommendation_reason_raw": "alasan",
                "recommendation_number": per_combo + 1 - i,  # sengaja terbalik
                "source_reference": "Ensiklopedia",
                "review_status": "pending",
            })
    return {"metadata": {}, "combinations": [], "recommendations": recs}


@pytest.fixture
def index():
    return MajorIndex.from_mapping(_fake_mapping())


def _ds(pid, bakat, minat):
    return {
        "participant_id": pid,
        "bakat": {"highest_score": 5, "top_categories": bakat},
        "minat": {"highest_score": 1, "top_categories": minat},
    }


def test_logic_match_dinormalisasi():
    for n in ["Logic Match", "logic match", "Logic Math", "Matematika Logic", "LOG"]:
        assert normalize_bakat(n) == "Matematika Logic"


def test_musical_sementara_ke_linguistik():
    for n in ["Musical", "musik", "Musikal", "MUS"]:
        assert normalize_bakat(n) == "Linguistik"

def test_bakat_asing_error():
    with pytest.raises(KeyError):
        normalize_bakat("Telepati")


def test_minat_kode_dan_sosial():
    assert normalize_minat("R") == "Realistic"
    assert normalize_minat("Sosial") == "Social"
    assert normalize_minat("social") == "Social"


def test_format_mapping_id():
    assert make_mapping_id("Realistic", "Eksistensial") == "REALISTIC_EKSISTENSIAL"
    assert make_mapping_id("Investigative", "Matematika Logic") == "INVESTIGATIVE_MATEMATIKA_LOGIC"


def test_index_terima_sosial():
    idx = MajorIndex.from_mapping(_fake_mapping(interest_social="Sosial"))
    assert len(idx.by_pair) == 54
    assert idx.lookup("Social", "Verbal")


def test_index_54_kombinasi_dan_urut(index):
    assert len(index.by_pair) == 54
    nums = [r["recommendation_number"] for r in index.lookup("Artistic", "Spasial")]
    assert nums == sorted(nums)


def test_top_with_ties():
    assert top_with_ties({"R": 3, "I": 5, "A": 5}) == ["I", "A"]
    assert top_with_ties({"R": 2}) == ["R"]
    assert top_with_ties({}) == []


def test_tanpa_seri(index):
    r = recommend(["I"], ["Logic Match"], index, 2)
    assert r["status"] == STATUS_OK and not r["is_tie"]
    assert [c["mapping_id"] for c in r["combinations"]] == ["INVESTIGATIVE_MATEMATIKA_LOGIC"]
    assert len(r["unique_majors"]) == 2


def test_seri_jadi_kartesian(index):
    r = recommend(["R", "S"], ["Verbal", "Spasial", "Kinestetik"], index)
    assert r["is_tie"]
    assert len(r["combinations"]) == 6
    assert {c["mapping_id"] for c in r["combinations"]} == {
        make_mapping_id(m, b)
        for m in ["Realistic", "Social"] for b in ["Verbal", "Spasial", "Kinestetik"]
    }
    assert len(r["unique_majors"]) == 12


def test_musical_saja_pakai_bab_linguistik(index):
    r = recommend(["A"], ["Musical"], index, 6)
    assert r["status"] == STATUS_OK
    assert r["open_issues"] == []
    assert r["combinations"][0]["mapping_id"] == "ARTISTIC_LINGUISTIK"
    assert r["unique_majors"]

def test_musical_seri_verbal_dua_kombinasi(index):
    r = recommend(["A"], ["Musical", "Verbal"], index)
    assert r["status"] == STATUS_OK
    assert {c["mapping_id"] for c in r["combinations"]} == {"ARTISTIC_LINGUISTIK", "ARTISTIC_VERBAL"}

def test_dari_15_skor_mentah(index):
    scores = {c: 1 for c in BAKAT_CODES}
    scores.update({"LOG": 5, "SPA": 5})
    scores.update({c: 0 for c in MINAT_CODES})
    scores["E"] = 1
    r = recommend_from_scores(scores, index, "x")
    assert r["is_tie"]
    assert {c["mapping_id"] for c in r["combinations"]} == {
        "ENTERPRISING_MATEMATIKA_LOGIC", "ENTERPRISING_SPASIAL",
    }


def test_simulasi_15_peserta(index):
    bakat = ["Verbal", "Logic Match", "Logic Match", "Kinestetik", "Spasial", "Musical",
             "Naturalistik", "Interpersonal", "Intrapersonal", "Eksistensial",
             "Logic Match", "Verbal", "Spasial", "Logic Match", "Kinestetik"]
    data = [_ds(i + 1, [b], ["R", "I"] if i % 4 == 0 else ["S"]) for i, b in enumerate(bakat)]
    results = recommend_all(data, index)
    assert len(results) == 15
    assert all(r["status"] == STATUS_OK for r in results)
    assert all(r["unique_majors"] for r in results)  # peserta 6 (Musical) -> Linguistik


def _ds_outputs():
    env = os.environ.get("SANEDU_DS_OUTPUTS")
    base = Path(env) if env else Path(__file__).resolve().parents[2] / "sanedu-ds" / "outputs"
    s, m = base / "tmb_scoring_results.json", base / "major_recommendation_mapping.json"
    return (s, m) if s.exists() and m.exists() else None


@pytest.mark.skipif(_ds_outputs() is None, reason="output sanedu-ds tidak ditemukan")
def test_data_asli_15_peserta():
    s, m = _ds_outputs()
    index = MajorIndex.from_file(m)
    assert len(index.by_pair) == 54, f"kombinasi terindeks {len(index.by_pair)}, dilewati {len(index.skipped)}"
    assert not index.skipped
    with open(s, encoding="utf-8") as f:
        results = recommend_all(json.load(f), index)
    assert len(results) == 15
    for r in results:
        if r["status"] != STATUS_OK:
            assert r["status"] == STATUS_BELUM_ADA_BAB, r
    terbuka = sorted(str(r["participant_id"]) for r in results if r["status"] != STATUS_OK)
    print("peserta tanpa jurusan (kasus terbuka):", terbuka)
