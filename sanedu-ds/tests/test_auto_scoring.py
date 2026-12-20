import sys
from pathlib import Path

import pandas as pd
import pytest

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "src"))
from auto_scoring import score_bakat, score_minat, score_participant


def valid_row():
    row = {"participant_id": "TEST-001"}
    row.update({f"bakat_q{i}": 3 for i in range(1, 28)})
    row.update({f"minat_q{i}": 0 for i in range(28, 238)})
    return row


def test_bakat_all_tied_when_all_answers_equal():
    result = score_bakat(valid_row())
    assert result["highest_score"] == 9
    assert len(result["top_categories"]) == 9


def test_bakat_mapping_and_score():
    row = valid_row()
    row["bakat_q1"] = 5
    row["bakat_q10"] = 5
    row["bakat_q19"] = 5
    result = score_bakat(row)
    assert result["scores"]["Kinestetik"] == 15
    assert result["top_categories"] == ["Kinestetik"]


def test_minat_all_zero_is_six_way_tie():
    result = score_minat(valid_row())
    assert result["highest_score"] == 0
    assert result["top_categories"] == ["R", "I", "A", "S", "E", "C"]


def test_minat_item_mapping_and_score():
    row = valid_row()
    # R includes item numbers 28-37, 92-101, and 156-168.
    # Dataset retains the printed document item numbers.
    for q in range(28, 38):
        row[f"minat_q{q}"] = 1
    result = score_minat(row)
    assert result["scores"]["R"] == 10
    assert result["top_categories"] == ["R"]


def test_invalid_bakat_value_raises_error():
    row = valid_row()
    row["bakat_q1"] = 6
    with pytest.raises(ValueError, match="Nilai tidak valid"):
        score_bakat(row)


def test_missing_minat_column_raises_error():
    row = valid_row()
    del row["minat_q237"]
    with pytest.raises(KeyError, match="Kolom jawaban tidak ditemukan"):
        score_minat(row)


def test_participant_result_has_two_scoring_groups():
    result = score_participant(valid_row())
    assert set(result) == {"participant_id", "bakat", "minat"}
