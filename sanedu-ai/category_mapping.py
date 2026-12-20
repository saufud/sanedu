"""Pemetaan kode kategori TMB dari backend ke nama bab Ensiklopedia Sanedu.

Musik (MUS) belum punya bab di Ensiklopedia, jadi dipetakan ke None.
VER dipetakan ke "Verbal"; bab "Linguistik" belum terjangkau dari skor.
TODO: konfirmasi ke Sanedu apakah MUS seharusnya memakai bab Linguistik.
"""

from __future__ import annotations

from typing import Optional

BAKAT = "bakat"
MINAT = "minat"

CATEGORY_MAP: dict[str, tuple[Optional[str], str]] = {
    "KIN": ("Kinestetik", BAKAT),
    "EKS": ("Eksistensial", BAKAT),
    "INTER": ("Interpersonal", BAKAT),
    "INTRA": ("Intrapersonal", BAKAT),
    "LOG": ("Matematika Logic", BAKAT),
    "MUS": ("Linguistik", BAKAT),  # sementara (mapping DS 18 Des 2026), menunggu konfirmasi Sanedu
    "NAT": ("Naturalistik", BAKAT),
    "VER": ("Verbal", BAKAT),
    "SPA": ("Spasial", BAKAT),
    "R": ("Realistic", MINAT),
    "I": ("Investigative", MINAT),
    "A": ("Artistic", MINAT),
    "S": ("Social", MINAT),
    "E": ("Enterprising", MINAT),
    "C": ("Conventional", MINAT),
}

BAKAT_CODES: tuple[str, ...] = tuple(k for k, (_, d) in CATEGORY_MAP.items() if d == BAKAT)
MINAT_CODES: tuple[str, ...] = tuple(k for k, (_, d) in CATEGORY_MAP.items() if d == MINAT)


def _normalize(code: str) -> str:
    return code.strip().upper()


def get_domain(code: str) -> str:
    return CATEGORY_MAP[_normalize(code)][1]


def get_bab_name(code: str) -> Optional[str]:
    return CATEGORY_MAP[_normalize(code)][0]


def describe(code: str) -> dict:
    key = _normalize(code)
    bab, domain = CATEGORY_MAP[key]
    return {"code": key, "bab": bab, "domain": domain, "mapped": bab is not None}


def split_scores(scores: dict[str, float]) -> dict[str, dict[str, float]]:
    """
    >>> split_scores({"LOG": 4, "R": 1})
    {'bakat': {'LOG': 4}, 'minat': {'R': 1}}
    """
    result: dict[str, dict[str, float]] = {BAKAT: {}, MINAT: {}}
    for code, value in scores.items():
        key = _normalize(code)
        if key not in CATEGORY_MAP:
            raise KeyError(f"Kode kategori tidak dikenal: {code!r}")
        result[CATEGORY_MAP[key][1]][key] = value
    return result


def unmapped_codes() -> list[str]:
    return [k for k, (bab, _) in CATEGORY_MAP.items() if bab is None]
