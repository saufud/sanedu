"""
Stage 6 - Major Recommendation Mapping
Ekstraksi Bab III dari Buku Ensiklopedia Minat Bakat Sanedu.

Install:
    pip install pymupdf pandas openpyxl

Run dari root project:
    python run_stage6.py --pdf "BUKU ENSIKLOPEDIA E 1.pdf" --output .

Catatan:
- Parser ini mengekstrak teks yang tersedia pada layer teks PDF.
- Setiap baris menyimpan halaman PDF dan halaman cetak buku.
- Hasil ekstraksi wajib ditinjau manusia sebelum dipakai sebagai knowledge base produksi.
"""

from __future__ import annotations

import argparse
import json
import re
from pathlib import Path
from typing import Any

import pymupdf
import pandas as pd


BOOK_NAME = "Ensiklopedia Minat Bakat - SANEDU 2026"
EXPECTED_INTERESTS = [
    "Realistic", "Investigative", "Social",
    "Artistic", "Enterprising", "Conventional"
]
EXPECTED_TALENTS = [
    "Eksistensial", "Kinestetik", "Matematika Logic",
    "Linguistik", "Intrapersonal", "Interpersonal",
    "Naturalistik", "Verbal", "Spasial"
]

# Baris judul kombinasi di buku: MINAT: ... lalu BAKAT: ...
COMBO_RE = re.compile(
    r"MINAT\s*:\s*([A-Z]+)\s+BAKAT\s*:\s*([A-Z ]+?)(?:\n|$)",
    re.IGNORECASE
)
ITEM_RE = re.compile(r"(?m)^\s*(\d{1,2})\.\s*(\S.+?)\s*$")
INTRO_END_RE = re.compile(r"Berikut adalah .*?:", re.IGNORECASE | re.DOTALL)


def normalize_space(value: str) -> str:
    value = value.replace("\u00a0", " ")
    value = re.sub(r"[ \t]+", " ", value)
    value = re.sub(r"\n{3,}", "\n\n", value)
    return value.strip()


def clean_pdf_noise(value: str) -> str:
    """Hapus footer/header berulang tanpa menghapus isi rekomendasi."""
    lines = []
    for raw in value.splitlines():
        line = raw.strip()
        if not line:
            lines.append("")
            continue
        if "EDISI PERTAMA" in line:
            continue
        if "HASIL ADALAH UPAYA YANG DIRENCANAKAN" in line:
            continue
        if re.fullmatch(r"BUKU SAKTI\s*[–-]\s*SANEDU\s*2026", line, re.I):
            continue
        # Nomor halaman cetak yang berdiri sendiri
        if re.fullmatch(r"\d{1,3}", line):
            continue
        lines.append(line)
    return normalize_space("\n".join(lines))


def find_combo_starts(doc: pymupdf.Document) -> list[dict[str, Any]]:
    starts = []
    for page_index in range(len(doc)):
        text = doc[page_index].get_text("text")
        match = COMBO_RE.search(text)
        if not match:
            continue
        interest = match.group(1).strip().title()
        talent = normalize_space(match.group(2)).title()
        starts.append({
            "pdf_page": page_index + 1,
            "interest": interest,
            "talent": talent,
        })
    return starts


def printed_page(pdf_page: int) -> int:
    """
    Dalam file ini, halaman cetak Bab III = nomor halaman PDF - 5.
    Ini diturunkan dari halaman pembuka kombinasi: PDF 20 = cetak 15.
    Tetap simpan nomor PDF sebagai referensi utama jika edisi berbeda.
    """
    return pdf_page - 5


def extract_intro(chunk: str) -> str:
    # Buang header MINAT/BAKAT, ambil uraian kombinasi sebelum kalimat daftar rekomendasi.
    header = COMBO_RE.search(chunk)
    body = chunk[header.end():] if header else chunk
    end = INTRO_END_RE.search(body)
    if end:
        body = body[:end.start()]
    return clean_pdf_noise(body)


def extract_items(chunk: str, pdf_start: int, pdf_end: int) -> list[dict[str, Any]]:
    matches = list(ITEM_RE.finditer(chunk))
    items = []
    for idx, match in enumerate(matches):
        number = int(match.group(1))
        title = normalize_space(match.group(2)).strip(" -–:")
        # Validasi urutan untuk menghindari nomor lain yang kebetulan berada di awal baris.
        if number != len(items) + 1:
            continue
        body_start = match.end()
        body_end = matches[idx + 1].start() if idx + 1 < len(matches) else len(chunk)
        reason = clean_pdf_noise(chunk[body_start:body_end])
        items.append({
            "recommendation_number": number,
            "major_name_raw": title,
            "recommendation_reason_raw": reason,
            "source_pdf_page_start": pdf_start,
            "source_pdf_page_end": pdf_end,
            "source_book_page_start": printed_page(pdf_start),
            "source_book_page_end": printed_page(pdf_end),
        })
    return items


def extract_book(pdf_path: str | Path) -> tuple[list[dict[str, Any]], list[dict[str, Any]]]:
    pdf_path = Path(pdf_path)
    if not pdf_path.exists():
        raise FileNotFoundError(f"PDF tidak ditemukan: {pdf_path}")

    doc = pymupdf.open(pdf_path)
    starts = find_combo_starts(doc)
    if len(starts) != 54:
        raise ValueError(
            f"Ditemukan {len(starts)} kombinasi, padahal struktur buku yang diharapkan 54. "
            "Periksa edisi PDF atau pola teks MINAT/BAKAT."
        )

    records: list[dict[str, Any]] = []
    combination_records: list[dict[str, Any]] = []

    for i, start in enumerate(starts):
        pdf_start = start["pdf_page"]
        pdf_end = (starts[i + 1]["pdf_page"] - 1) if i + 1 < len(starts) else pdf_start

        page_texts = [
            doc[p - 1].get_text("text")
            for p in range(pdf_start, pdf_end + 1)
        ]
        chunk = "\n".join(page_texts)
        intro = extract_intro(chunk)
        items = extract_items(chunk, pdf_start, pdf_end)

        combo_id = f"{start['interest'].upper()}_{re.sub(r'[^A-Z0-9]+', '_', start['talent'].upper()).strip('_')}"
        combo = {
            "mapping_id": combo_id,
            "interest_category": start["interest"],
            "talent_category": start["talent"],
            "combination_description": intro,
            "recommendation_count_extracted": len(items),
            "source_book": BOOK_NAME,
            "source_pdf": pdf_path.name,
            "source_pdf_page_start": pdf_start,
            "source_pdf_page_end": pdf_end,
            "source_book_page_start": printed_page(pdf_start),
            "source_book_page_end": printed_page(pdf_end),
            "extraction_status": "needs_review",
        }
        combination_records.append(combo)

        for item in items:
            records.append({
                "recommendation_id": f"{combo_id}_{item['recommendation_number']:02d}",
                "mapping_id": combo_id,
                "interest_category": start["interest"],
                "talent_category": start["talent"],
                "major_name_raw": item["major_name_raw"],
                "recommendation_reason_raw": item["recommendation_reason_raw"],
                "recommendation_number": item["recommendation_number"],
                "combination_description": intro,
                "source_book": BOOK_NAME,
                "source_pdf": pdf_path.name,
                "source_pdf_page_start": item["source_pdf_page_start"],
                "source_pdf_page_end": item["source_pdf_page_end"],
                "source_book_page_start": item["source_book_page_start"],
                "source_book_page_end": item["source_book_page_end"],
                "source_section": "Bab III - Analisis Minat dan Bakat",
                "source_reference": (
                    f"{BOOK_NAME}, Bab III, halaman buku "
                    f"{item['source_book_page_start']}-{item['source_book_page_end']} "
                    f"(halaman PDF {item['source_pdf_page_start']}-{item['source_pdf_page_end']})"
                ),
                "extraction_method": "pdf_text_regex",
                "review_status": "pending",
                "review_notes": "",
            })

    # Pemeriksaan cakupan 6 x 9
    observed = {(x["interest_category"], x["talent_category"]) for x in combination_records}
    expected = {(a, b) for a in EXPECTED_INTERESTS for b in EXPECTED_TALENTS}
    missing = sorted(expected - observed)
    unexpected = sorted(observed - expected)
    if missing or unexpected:
        raise ValueError(f"Taxonomy kombinasi tidak sesuai. Missing={missing}; unexpected={unexpected}")

    return records, combination_records


def write_outputs(
    records: list[dict[str, Any]],
    combinations: list[dict[str, Any]],
    output_dir: str | Path,
) -> dict[str, str]:
    output_dir = Path(output_dir)
    data_dir = output_dir / "outputs"
    data_dir.mkdir(parents=True, exist_ok=True)

    df = pd.DataFrame(records)
    combo_df = pd.DataFrame(combinations)

    csv_path = data_dir / "major_recommendation_mapping.csv"
    json_path = data_dir / "major_recommendation_mapping.json"
    combo_csv_path = data_dir / "major_recommendation_combinations.csv"
    xlsx_path = data_dir / "major_recommendation_mapping.xlsx"

    df.to_csv(csv_path, index=False, encoding="utf-8-sig")
    combo_df.to_csv(combo_csv_path, index=False, encoding="utf-8-sig")

    payload = {
        "metadata": {
            "source_book": BOOK_NAME,
            "chapter": "Bab III - Analisis Minat dan Bakat",
            "combination_count": len(combinations),
            "recommendation_count": len(records),
            "review_required": True,
            "warning": (
                "Hasil ekstraksi otomatis; nama jurusan dan alasan harus diverifikasi "
                "terhadap halaman sumber sebelum digunakan oleh sistem Gen AI."
            ),
        },
        "combinations": combinations,
        "recommendations": records,
    }
    json_path.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")

    with pd.ExcelWriter(xlsx_path, engine="openpyxl") as writer:
        df.to_excel(writer, sheet_name="recommendations", index=False)
        combo_df.to_excel(writer, sheet_name="combinations", index=False)
        audit = pd.DataFrame([
            {"check": "Jumlah kombinasi", "value": len(combinations), "expected": 54},
            {"check": "Jumlah rekomendasi", "value": len(records), "expected": "bervariasi"},
            {"check": "Rekomendasi tanpa alasan", "value": int(df["recommendation_reason_raw"].fillna("").str.len().eq(0).sum()), "expected": 0},
            {"check": "Kombinasi tanpa rekomendasi", "value": int(combo_df["recommendation_count_extracted"].eq(0).sum()), "expected": 0},
            {"check": "Status review", "value": "pending untuk seluruh baris", "expected": "manual verification"},
        ])
        audit.to_excel(writer, sheet_name="quality_checks", index=False)

    return {
        "csv": str(csv_path),
        "json": str(json_path),
        "combinations_csv": str(combo_csv_path),
        "xlsx": str(xlsx_path),
    }


def write_documentation(
    records: list[dict[str, Any]],
    combinations: list[dict[str, Any]],
    output_dir: str | Path,
    source_pdf: str | Path,
) -> Path:
    output_dir = Path(output_dir)
    doc_dir = output_dir / "documentation"
    doc_dir.mkdir(parents=True, exist_ok=True)
    empty_reasons = sum(not str(r["recommendation_reason_raw"]).strip() for r in records)
    zero_combo = sum(c["recommendation_count_extracted"] == 0 for c in combinations)
    doc_path = doc_dir / "06_recommendation_mapping.md"

    content = f"""# Stage 6 — Major Recommendation Mapping

## Tujuan
Membangun dataset pemetaan kombinasi kategori minat dan bakat ke rekomendasi jurusan berdasarkan Bab III buku sumber, agar dapat dipakai sebagai referensi terstruktur untuk penyusunan draft interpretasi/rekomendasi Gen AI.

## Sumber
- Buku: {BOOK_NAME}
- File sumber: `{Path(source_pdf).name}`
- Bagian: Bab III — Analisis Minat dan Bakat
- Cakupan kombinasi: halaman buku 15–132 (rujukan halaman PDF juga disimpan di setiap baris).

## Hasil ekstraksi
- Kombinasi ditemukan: **{len(combinations)}**
- Baris rekomendasi jurusan: **{len(records)}**
- Kombinasi tanpa rekomendasi terdeteksi: **{zero_combo}**
- Baris tanpa alasan terdeteksi: **{empty_reasons}**

## Struktur dataset
Satu baris pada `major_recommendation_mapping.csv` mewakili satu rekomendasi jurusan untuk satu kombinasi minat–bakat.

Kolom penting:
- `mapping_id`: ID kombinasi minat–bakat.
- `interest_category`, `talent_category`: kategori yang menjadi kunci mapping.
- `major_name_raw`: nama jurusan sebagaimana diekstrak dari buku; belum dinormalisasi.
- `recommendation_reason_raw`: alasan rekomendasi sebagaimana diekstrak; pertahankan teks mentah.
- `combination_description`: uraian umum kombinasi dari buku.
- `source_book_page_start/end`: halaman cetak buku.
- `source_pdf_page_start/end`: halaman fisik PDF.
- `source_reference`: referensi yang dapat ditelusuri.
- `review_status`: status verifikasi manusia.

## Urutan penggunaan
1. Jalankan `python run_stage6.py --pdf "BUKU ENSIKLOPEDIA E 1.pdf" --output .`
2. Buka `data/major_recommendation_mapping.xlsx`.
3. Periksa setiap baris terhadap halaman sumber yang tercantum.
4. Koreksi salah baca OCR/ekstraksi pada kolom `major_name_raw` dan `recommendation_reason_raw`; jangan menghapus teks mentah tanpa jejak.
5. Ubah `review_status` menjadi `verified` hanya setelah pemeriksaan.
6. Gunakan hanya baris `verified` untuk konsumsi downstream.

## Batasan referensi
- Dataset hanya memetakan kategori minat–bakat yang dibahas dalam Bab III.
- Rekomendasi adalah isi buku, bukan jaminan bahwa jurusan pasti cocok atau menjamin keberhasilan akademik/karier.
- Nama jurusan dalam buku dapat berupa gabungan beberapa program studi, rumpun/fakultas, atau istilah umum. Jangan otomatis menganggap setiap nama setara dengan satu program studi resmi.
- Buku tidak menyediakan bobot numerik kecocokan jurusan. Urutan rekomendasi dipertahankan sebagai urutan sumber, bukan skor probabilitas.
- Mapping ini tidak otomatis menentukan universitas, daya tampung, prospek kerja, atau kelayakan SNBP/SNBT.
- Semua hasil ekstraksi berstatus `pending` sampai diverifikasi manual.

## Quality checks awal
- 54 kombinasi diharapkan (6 kategori minat × 9 kategori bakat).
- Pemeriksaan jumlah rekomendasi per kombinasi tersedia pada sheet `combinations`.
- Periksa alasan kosong, judul yang terpotong, nomor yang hilang, dan rentang halaman.
"""
    doc_path.write_text(content, encoding="utf-8")
    return doc_path


def main() -> None:
    parser = argparse.ArgumentParser(description="Build Stage 6 major recommendation mapping.")
    parser.add_argument("--pdf", required=True, help="Path PDF Ensiklopedia Minat Bakat")
    parser.add_argument("--output", default=".", help="Root output project directory")
    args = parser.parse_args()

    records, combinations = extract_book(args.pdf)
    paths = write_outputs(records, combinations, args.output)
    doc_path = write_documentation(records, combinations, args.output, args.pdf)

    print("\nSTAGE 6 SELESAI")
    print(f"Kombinasi: {len(combinations)}")
    print(f"Rekomendasi: {len(records)}")
    for name, path in paths.items():
        print(f"{name}: {path}")
    print(f"documentation: {doc_path}")
    print("\nPENTING: semua baris masih berstatus pending; lakukan verifikasi manual.")


if __name__ == "__main__":
    main()
