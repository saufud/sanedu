"""Rule-based scoring functions for Sanedu Tes Minat Bakat (TMB).

Input columns:
- Bakat: bakat_q1 ... bakat_q27, each integer 1-5.
- Minat: minat_q1 ... minat_q210, each integer 0 or 1.
  minat_q1 corresponds to document item 28; minat_q210 corresponds to item 237.

This module calculates category totals and returns ALL categories tied for the
highest score. It does not generate study-program recommendations or GenAI JSON.
"""
from __future__ import annotations

from numbers import Number
from typing import Any

import pandas as pd


BAKAT_QUESTION_MAPPING = {
    "Kinestetik": (1, 10, 19),
    "Eksistensial": (2, 11, 20),
    "Interpersonal": (3, 12, 21),
    "Intrapersonal": (4, 13, 22),
    "Logic Match": (5, 14, 23),
    "Musical": (6, 15, 24),
    "Naturalistik": (7, 16, 25),
    "Verbal": (8, 17, 26),
    "Spasial": (9, 18, 27),
}

# These are item numbers as printed in TES MINAT BAKAT.docx.
# The dataset's minat_q columns are indexed from 1, offset by 27:
# item 28 -> minat_q1; item 237 -> minat_q210.
RIASEC_ITEM_MAPPING = {
    "R": tuple(range(28, 38)) + tuple(range(92, 102)) + tuple(range(156, 169)),
    "I": tuple(range(38, 48)) + tuple(range(102, 113)) + tuple(range(169, 183)),
    "A": tuple(range(48, 59)) + tuple(range(113, 123)) + tuple(range(183, 197)),
    "S": tuple(range(59, 70)) + tuple(range(123, 134)) + tuple(range(197, 210)),
    "E": tuple(range(70, 81)) + tuple(range(134, 145)) + tuple(range(210, 224)),
    "C": tuple(range(81, 92)) + tuple(range(145, 156)) + tuple(range(224, 238)),
}


def _validated_value(value: Any, *, column: str, allowed: set[int]) -> int:
    """Validate one response and return it as int."""
    if pd.isna(value):
        raise ValueError(f"Nilai kosong pada kolom {column}.")
    if isinstance(value, bool) or not isinstance(value, Number):
        raise ValueError(
            f"Nilai tidak valid pada kolom {column}: {value!r}. "
            f"Nilai harus berupa angka {sorted(allowed)}."
        )
    numeric = float(value)
    if not numeric.is_integer() or int(numeric) not in allowed:
        raise ValueError(
            f"Nilai tidak valid pada kolom {column}: {value!r}. "
            f"Nilai harus berupa angka {sorted(allowed)}."
        )
    return int(numeric)


def _get_answers(
    row: pd.Series | dict[str, Any],
    *,
    prefix: str,
    count: int,
    allowed: set[int],
) -> dict[int, int]:
    """Read and validate sequential answer columns from a participant row."""
    answers: dict[int, int] = {}
    missing = []
    for question_no in range(1, count + 1):
        col = f"{prefix}_q{question_no}"
        if col not in row:
            missing.append(col)
            continue
        answers[question_no] = _validated_value(
            row[col], column=col, allowed=allowed
        )
    if missing:
        preview = ", ".join(missing[:5])
        suffix = " ..." if len(missing) > 5 else ""
        raise KeyError(f"Kolom jawaban tidak ditemukan: {preview}{suffix}")
    return answers


def score_bakat(row: pd.Series | dict[str, Any]) -> dict[str, Any]:
    """Calculate nine Bakat subtotals and all highest-scoring categories."""
    answers = _get_answers(row, prefix="bakat", count=27, allowed={1, 2, 3, 4, 5})
    scores = {
        category: sum(answers[q] for q in questions)
        for category, questions in BAKAT_QUESTION_MAPPING.items()
    }
    highest = max(scores.values())
    return {
        "scores": scores,
        "highest_score": highest,
        "top_categories": [
            category for category, score in scores.items() if score == highest
        ],
    }


def score_minat(row: pd.Series | dict[str, Any]) -> dict[str, Any]:
    """Calculate six RIASEC totals and all highest-scoring categories.

    Dataset column names retain the printed item numbers:
    minat_q28 through minat_q237.
    """
    answers: dict[int, int] = {}
    missing = []
    for item_no in range(28, 238):
        col = f"minat_q{item_no}"
        if col not in row:
            missing.append(col)
            continue
        answers[item_no] = _validated_value(
            row[col], column=col, allowed={0, 1}
        )
    if missing:
        preview = ", ".join(missing[:5])
        suffix = " ..." if len(missing) > 5 else ""
        raise KeyError(f"Kolom jawaban tidak ditemukan: {preview}{suffix}")

    scores = {
        category: sum(answers[item_no] for item_no in item_numbers)
        for category, item_numbers in RIASEC_ITEM_MAPPING.items()
    }
    highest = max(scores.values())
    return {
        "scores": scores,
        "highest_score": highest,
        "top_categories": [
            category for category, score in scores.items() if score == highest
        ],
    }


def score_participant(row: pd.Series | dict[str, Any]) -> dict[str, Any]:
    """Return the two Stage 5 result groups for one participant."""
    participant_id = row.get("participant_id") if hasattr(row, "get") else None
    result = {
        "bakat": score_bakat(row),
        "minat": score_minat(row),
    }
    if participant_id is not None:
        result["participant_id"] = participant_id
    return result


def score_dataframe(df: pd.DataFrame) -> pd.DataFrame:
    """Score all participants and return one row per participant.

    Category score dictionaries and tied top-category lists are kept as Python
    objects in the resulting DataFrame. JSON serialization is intentionally
    deferred to the later GenAI integration stage.
    """
    results = [score_participant(row) for _, row in df.iterrows()]
    return pd.DataFrame(results)
