"""15 payload skor sintetis dalam format request Kontrak v0.1, tanpa data pribadi.

Dipakai untuk uji F-07 dan benchmark F-09.

Skala diasumsikan bakat maks 25 dan minat maks 6. Sesuaikan BAKAT_MAX dan MINAT_MAX
bila aturan scoring dari DS berbeda.
"""

from __future__ import annotations

from category_mapping import BAKAT_CODES, MINAT_CODES

BAKAT_MAX, MINAT_MAX = 25, 6
_NAMES = {
    "KIN": "Kinestetik", "EKS": "Eksistensial", "INTER": "Interpersonal", "INTRA": "Intrapersonal",
    "LOG": "Logic Math", "MUS": "Musical", "NAT": "Naturalistik", "VER": "Verbal", "SPA": "Spasial",
    "R": "Realistic", "I": "Investigative", "A": "Artistic", "S": "Social", "E": "Enterprising", "C": "Conventional",
}


def make_payload(case_id: str, bakat_top: dict, minat_top: dict, max_recommendations: int = 3,
                 context: dict | None = None, base_bakat: int = 12, base_minat: int = 2) -> dict:
    """Semua dimensi diisi skor dasar, lalu ditimpa oleh bakat_top dan minat_top.

    assessment_id berbentuk UUID dengan dua digit terakhir = case_id.
    """
    scores = {c: base_bakat for c in BAKAT_CODES} | {c: base_minat for c in MINAT_CODES}
    scores |= bakat_top | minat_top
    p = {
        "assessment_id": f"00000000-0000-4000-8000-0000000000{case_id[-2:]:0>2}",
        "test": {"code": "MINAT_BAKAT_V1", "version": "1.0"},
        "scores": [
            {"dimension_code": c, "dimension_name": _NAMES[c], "score": scores[c],
             "max_score": BAKAT_MAX if c in BAKAT_CODES else MINAT_MAX}
            for c in BAKAT_CODES + MINAT_CODES
        ],
        "options": {"max_recommendations": max_recommendations},
    }
    if context:
        p["context"] = context
    return p


_SMA_IPA = {"education_level": "SMA", "school_track": "IPA"}
_SMA_IPS = {"education_level": "SMA", "school_track": "IPS"}

# (case_id, deskripsi, bakat teratas, minat teratas, max_recommendations, context, harapan)
CASES = [
    ("01", "tunggal I x LOG", {"LOG": 22}, {"I": 6}, 3, _SMA_IPA, "ok"),
    ("02", "tunggal S x INTER", {"INTER": 21}, {"S": 5}, 3, _SMA_IPS, "ok"),
    ("03", "tunggal A x SPA", {"SPA": 20}, {"A": 6}, 3, None, "ok"),
    ("04", "tunggal R x KIN", {"KIN": 23}, {"R": 5}, 3, {"education_level": "SMK", "school_track": "KEJURUAN"}, "ok"),
    ("05", "tunggal E x VER", {"VER": 19}, {"E": 6}, 3, _SMA_IPS, "ok"),
    ("06", "tunggal C x INTRA", {"INTRA": 20}, {"C": 4}, 3, None, "ok"),
    ("07", "seri bakat LOG=SPA", {"LOG": 21, "SPA": 21}, {"I": 5}, 3, _SMA_IPA, "ok"),
    ("08", "seri minat S=E", {"INTER": 22}, {"S": 5, "E": 5}, 3, _SMA_IPS, "ok"),
    ("09", "seri ganda 2x2", {"NAT": 20, "EKS": 20}, {"R": 4, "I": 4}, 3, _SMA_IPA, "ok"),
    ("10", "seri 3 bakat", {"KIN": 18, "INTER": 18, "INTRA": 18}, {"E": 6}, 3, None, "ok"),
    ("11", "hanya Musical (sementara -> Linguistik)", {"MUS": 24}, {"A": 6}, 3, None, "ok"),
    ("12", "Musical seri Verbal", {"MUS": 22, "VER": 22}, {"S": 5}, 3, {"education_level": "MA", "school_track": "BAHASA"}, "ok"),
    ("13", "semua skor sama", {}, {}, 3, None, "ok"),
    ("14", "max_recommendations 1", {"LOG": 22}, {"C": 5}, 1, _SMA_IPA, "ok"),
    ("15", "max_recommendations 5, seri minat", {"SPA": 21}, {"A": 5, "R": 5}, 5, None, "ok"),
]


def all_payloads() -> list[tuple[str, str, dict, str]]:
    """[(case_id, deskripsi, payload, harapan)]"""
    return [(cid, desc, make_payload(cid, b, m, n, ctx), exp) for cid, desc, b, m, n, ctx, exp in CASES]
