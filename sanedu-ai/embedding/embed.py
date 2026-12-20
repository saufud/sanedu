import argparse
import hashlib
import os
from pathlib import Path
from typing import Any

import pandas as pd
from dotenv import load_dotenv
from pinecone import Pinecone

load_dotenv()

PROJECT_ROOT = Path(__file__).resolve().parent.parent
DEFAULT_CSV = PROJECT_ROOT / "data" / "sanedu_hal_4_133_3kolom.csv"
DEFAULT_INDEX_NAME = "sanedu-rag"
DEFAULT_NAMESPACE = "sanedu"


def load_embedding_rows(csv_path: Path) -> list[dict[str, Any]]:
    if not csv_path.exists():
        raise FileNotFoundError(f"File CSV tidak ditemukan: {csv_path}")

    frame = pd.read_csv(csv_path)
    required_columns = {"source_pdf", "book_page", "text"}
    missing_columns = sorted(required_columns - set(frame.columns))
    if missing_columns:
        raise ValueError(
            f"Kolom CSV wajib tidak ditemukan: {', '.join(missing_columns)}"
        )

    rows: list[dict[str, Any]] = []
    for row_index, row in frame.iterrows():
        text = "" if pd.isna(row["text"]) else str(row["text"]).strip()
        if not text:
            raise ValueError(f"Baris CSV {row_index + 2} memiliki teks kosong.")

        source_pdf = "" if pd.isna(row["source_pdf"]) else str(row["source_pdf"]).strip()
        page = "" if pd.isna(row["book_page"]) else str(row["book_page"]).strip()
        rows.append({
            "row_index": int(row_index),
            "source_pdf": source_pdf,
            "book_page": page,
            "text": text,
        })
    return rows


def make_document_id(row: dict[str, Any]) -> str:
    identity = (
        f"{row['source_pdf']}|{row['book_page']}|"
        f"{row['row_index']}|{row['text']}"
    )
    digest = hashlib.sha256(identity.encode("utf-8")).hexdigest()[:16]
    source = Path(row["source_pdf"]).stem if row["source_pdf"] else "row"
    safe_source = "".join(
        char if char.isalnum() or char in "-_" else "-"
        for char in source
    )
    return f"{safe_source}-{row['row_index']}-{digest}"


def upsert_records(rows: list[dict[str, Any]]) -> dict[str, Any]:
    index_name = os.getenv("PINECONE_INDEX_NAME", DEFAULT_INDEX_NAME)
    namespace = os.getenv("PINECONE_NAMESPACE", DEFAULT_NAMESPACE)
    api_key = os.getenv("PINECONE_API_KEY")

    if not api_key:
        raise ValueError("PINECONE_API_KEY belum diatur di environment atau file .env.")
    if not namespace.strip():
        raise ValueError("PINECONE_NAMESPACE tidak boleh kosong.")

    batch_size = int(os.getenv("PINECONE_UPSERT_BATCH_SIZE", "50"))
    if batch_size <= 0:
        raise ValueError("PINECONE_UPSERT_BATCH_SIZE harus lebih dari 0.")

    pc = Pinecone(api_key=api_key)
    if not pc.has_index(index_name):
        pc.create_index_for_model(
            name=index_name,
            cloud=os.getenv("PINECONE_CLOUD", "aws"),
            region=os.getenv("PINECONE_REGION", "us-east-1"),
            embed={
                "model": "llama-text-embed-v2",
                "field_map": {"text": "chunk_text"},
            },
        )

    documents = [
        {
            "_id": make_document_id(row),
            "chunk_text": row["text"],
            "source_pdf": row["source_pdf"],
            "book_page": row["book_page"],
            "row_index": row["row_index"],
        }
        for row in rows
    ]

    index = pc.Index(index_name)
    index.documents.batch_upsert(
        namespace=namespace,
        documents=documents,
        batch_size=batch_size,
        show_progress=True,
    )

    return {
        "index_name": index_name,
        "upsert_count": len(documents),
    }


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Simpan teks CSV ke index native embedding Pinecone."
    )
    parser.add_argument(
        "--csv",
        type=Path,
        default=DEFAULT_CSV,
        help="File CSV sumber.",
    )
    parser.add_argument(
        "--dry-run",
        action="store_true",
        help="Hanya validasi CSV, jangan upsert.",
    )
    args = parser.parse_args()

    try:
        rows = load_embedding_rows(args.csv.resolve())
    except (FileNotFoundError, ValueError, pd.errors.ParserError) as exc:
        parser.error(str(exc))

    print("\n=== STATUS DATA ===")
    print(f"CSV           : {args.csv.resolve()}")
    print(f"Baris Valid   : {len(rows)} teks")
    print("Embedding     : llama-text-embed-v2 (native Pinecone)")

    if args.dry_run:
        print("Mode dry-run: document tidak disimpan ke Pinecone.")
        return 0

    try:
        result = upsert_records(rows)
    except (ValueError, RuntimeError) as exc:
        print(f"Pinecone      : GAGAL - {exc}")
        return 1

    print(f"Index         : {result['index_name']}")
    print(f"Berhasil Upsert: {result['upsert_count']} document")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
