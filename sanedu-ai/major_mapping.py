"""Skor TMB -> kategori teratas (seri ikut semua) -> mapping_id -> jurusan.

Daftar jurusan diambil dari major_recommendation_mapping.json.
"Musical" belum punya bab Ensiklopedia, hasilnya berstatus STATUS_BELUM_ADA_BAB.
"""

from __future__ import annotations

import argparse
import json
import re
from dataclasses import dataclass, field
from itertools import product
from pathlib import Path
from typing import Iterable, Optional

from category_mapping import BAKAT, MINAT, get_bab_name, split_scores

STATUS_OK = "ok"
STATUS_BELUM_ADA_BAB = "belum_ada_bab"
STATUS_TIDAK_ADA_DATA = "tidak_ada_data"

BAKAT_BAB = (
    "Eksistensial", "Kinestetik", "Matematika Logic", "Linguistik", "Intrapersonal",
    "Interpersonal", "Naturalistik", "Verbal", "Spasial",
)
MINAT_BAB = ("Realistic", "Investigative", "Artistic", "Social", "Enterprising", "Conventional")

_UNMAPPED = object()


def _key(name: str) -> str:
    return re.sub(r"[^a-z0-9]+", " ", str(name).lower()).strip()


_BAKAT_ALIASES: dict[str, object] = {_key(b): b for b in BAKAT_BAB}
_BAKAT_ALIASES.update({
    _key("Logic Match"): "Matematika Logic",
    _key("Logic Math"): "Matematika Logic",
    _key("Logika Matematika"): "Matematika Logic",
    _key("Logical Mathematical"): "Matematika Logic",
    _key("Kinesthetic"): "Kinestetik",
    _key("Existential"): "Eksistensial",
    _key("Naturalist"): "Naturalistik",
    _key("Naturalistic"): "Naturalistik",
    _key("Spatial"): "Spasial",
    _key("Linguistic"): "Linguistik",
    _key("Musical"): "Linguistik",  # sementara, menunggu konfirmasi Sanedu
    _key("Musik"): "Linguistik",  # sementara, menunggu konfirmasi Sanedu
    _key("Musikal"): "Linguistik",  # sementara, menunggu konfirmasi Sanedu
})

_MINAT_ALIASES: dict[str, str] = {_key(m): m for m in MINAT_BAB}
_MINAT_ALIASES.update({_key(m[0]): m for m in MINAT_BAB})
_MINAT_ALIASES[_key("Sosial")] = "Social"


def normalize_bakat(name: str) -> Optional[str]:
    """Nama DS, nama bab, atau kode backend -> nama bab. None untuk Musical, KeyError bila tak dikenal."""
    k = _key(name)
    if k in _BAKAT_ALIASES:
        v = _BAKAT_ALIASES[k]
        return None if v is _UNMAPPED else v  # type: ignore[return-value]
    try:
        return get_bab_name(name)
    except KeyError:
        raise KeyError(f"Nama bakat tidak dikenal: {name!r}") from None


def normalize_minat(name: str) -> str:
    k = _key(name)
    if k in _MINAT_ALIASES:
        return _MINAT_ALIASES[k]
    raise KeyError(f"Nama minat tidak dikenal: {name!r}")


def make_mapping_id(minat_bab: str, bakat_bab: str) -> str:
    return f"{_key(minat_bab).replace(' ', '_')}_{_key(bakat_bab).replace(' ', '_')}".upper()


def top_with_ties(scores: dict[str, float]) -> list[str]:
    if not scores:
        return []
    best = max(scores.values())
    return [c for c, v in scores.items() if v == best]


@dataclass
class MajorIndex:
    by_pair: dict[tuple[str, str], list[dict]] = field(default_factory=dict)
    mapping_ids: dict[tuple[str, str], str] = field(default_factory=dict)
    skipped: list[dict] = field(default_factory=list)

    @classmethod
    def from_mapping(cls, data: dict) -> "MajorIndex":
        idx = cls()
        for rec in data.get("recommendations", []):
            try:
                minat = normalize_minat(rec["interest_category"])
                bakat = normalize_bakat(rec["talent_category"])
            except KeyError:
                idx.skipped.append(rec)
                continue
            if bakat is None:
                idx.skipped.append(rec)
                continue
            pair = (minat, bakat)
            idx.by_pair.setdefault(pair, []).append(rec)
            idx.mapping_ids.setdefault(pair, rec.get("mapping_id") or make_mapping_id(*pair))
        for recs in idx.by_pair.values():
            recs.sort(key=lambda r: (r.get("recommendation_number") is None, r.get("recommendation_number") or 0))
        return idx

    @classmethod
    def from_file(cls, path: str | Path) -> "MajorIndex":
        with open(path, encoding="utf-8") as f:
            return cls.from_mapping(json.load(f))

    def lookup(self, minat_bab: str, bakat_bab: str) -> list[dict]:
        return self.by_pair.get((minat_bab, bakat_bab), [])

    def mapping_id(self, minat_bab: str, bakat_bab: str) -> str:
        return self.mapping_ids.get((minat_bab, bakat_bab)) or make_mapping_id(minat_bab, bakat_bab)


def _major_view(rec: dict) -> dict:
    return {
        "recommendation_id": rec.get("recommendation_id"),
        "major_name": rec.get("major_name_raw"),
        "reason": rec.get("recommendation_reason_raw"),
        "recommendation_number": rec.get("recommendation_number"),
        "source_reference": rec.get("source_reference"),
        "review_status": rec.get("review_status"),
    }


def recommend(
    minat_top: Iterable[str],
    bakat_top: Iterable[str],
    index: MajorIndex,
    participant_id=None,
) -> dict:
    """Minat-teratas x bakat-teratas -> jurusan per mapping_id."""
    minat_list = [normalize_minat(m) for m in minat_top]
    bakat_raw = list(bakat_top)

    combos = []
    for m, b_raw in product(minat_list, bakat_raw):
        b = normalize_bakat(b_raw)
        if b is None:
            combos.append({
                "mapping_id": None, "minat": m, "bakat": None, "bakat_input": b_raw,
                "status": STATUS_BELUM_ADA_BAB, "majors": [],
            })
            continue
        recs = index.lookup(m, b)
        combos.append({
            "mapping_id": index.mapping_id(m, b), "minat": m, "bakat": b, "bakat_input": b_raw,
            "status": STATUS_OK if recs else STATUS_TIDAK_ADA_DATA,
            "majors": [_major_view(r) for r in recs],
        })

    seen, unique = set(), []
    for c in combos:
        for mj in c["majors"]:
            name = (mj["major_name"] or "").strip()
            if name and name.lower() not in seen:
                seen.add(name.lower())
                unique.append(name)

    statuses = {c["status"] for c in combos}
    if STATUS_OK in statuses:
        status = STATUS_OK
    elif statuses == {STATUS_BELUM_ADA_BAB}:
        status = STATUS_BELUM_ADA_BAB
    else:
        status = STATUS_TIDAK_ADA_DATA

    return {
        "participant_id": participant_id,
        "status": status,
        "is_tie": len(minat_list) > 1 or len(bakat_raw) > 1,
        "minat_top": minat_list,
        "bakat_top": bakat_raw,
        "combinations": combos,
        "unique_majors": unique,
        "open_issues": sorted({c["bakat_input"] for c in combos if c["status"] == STATUS_BELUM_ADA_BAB}),
    }


def recommend_from_scores(scores: dict[str, float], index: MajorIndex, participant_id=None) -> dict:
    split = split_scores(scores)
    return recommend(top_with_ties(split[MINAT]), top_with_ties(split[BAKAT]), index, participant_id)


def recommend_from_ds_record(record: dict, index: MajorIndex) -> dict:
    return recommend(
        record["minat"]["top_categories"],
        record["bakat"]["top_categories"],
        index,
        record.get("participant_id"),
    )


def recommend_all(scoring_results: list[dict], index: MajorIndex) -> list[dict]:
    return [recommend_from_ds_record(r, index) for r in scoring_results]


def _summary_line(r: dict) -> str:
    combos = ", ".join(c["mapping_id"] or f"{c['minat']}x{c['bakat_input']}(belum ada bab)" for c in r["combinations"])
    seri = " [SERI]" if r["is_tie"] else ""
    return f"peserta {r['participant_id']}: {r['status']}{seri}, {len(r['unique_majors'])} jurusan | {combos}"


def main(argv=None) -> int:
    p = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    p.add_argument("--scoring", required=True, help="path tmb_scoring_results.json")
    p.add_argument("--mapping", required=True, help="path major_recommendation_mapping.json")
    p.add_argument("--out", help="tulis hasil lengkap ke file JSON")
    a = p.parse_args(argv)

    index = MajorIndex.from_file(a.mapping)
    with open(a.scoring, encoding="utf-8") as f:
        results = recommend_all(json.load(f), index)

    for r in results:
        print(_summary_line(r))
    ok = sum(r["status"] == STATUS_OK for r in results)
    print(f"\n{ok}/{len(results)} peserta dapat daftar jurusan; {len(index.by_pair)} kombinasi terindeks; "
          f"{len(index.skipped)} baris mapping dilewati.")
    if a.out:
        with open(a.out, "w", encoding="utf-8") as f:
            json.dump(results, f, ensure_ascii=False, indent=2)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
