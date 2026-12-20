import argparse
import sys
from pathlib import Path

import pytest

PROJECT_ROOT = Path(__file__).resolve().parent.parent
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

from rag.retrieve import RAGDocument, RAGRetriever, retrieve_context


def test_document_dataclass_keeps_retrieval_metadata():
    document = RAGDocument(
        id="doc-1",
        score=0.9,
        text="Pemikir strategis yang imajinatif.",
        source_pdf="BUKU ENSIKLOPEDIA E 1.pdf",
        book_page="4",
        row_index=0,
    )

    assert document.text
    assert document.source_pdf
    assert document.book_page == "4"


def test_retriever_rejects_empty_question_without_pinecone_key(monkeypatch):
    monkeypatch.delenv("PINECONE_API_KEY", raising=False)
    retriever = RAGRetriever()
    with pytest.raises(ValueError, match="Pertanyaan RAG tidak boleh kosong"):
        retriever.retrieve("   ", top_k=3)
    assert retriever._index is None


def test_retriever_rejects_invalid_top_k_without_pinecone_key(monkeypatch):
    monkeypatch.delenv("PINECONE_API_KEY", raising=False)
    retriever = RAGRetriever()
    with pytest.raises(ValueError, match="top_k harus lebih dari 0"):
        retriever.retrieve("Apa ciri INTJ?", top_k=0)
    assert retriever._index is None


def test_retriever_checks_pinecone_key_only_when_searching(monkeypatch):
    monkeypatch.delenv("PINECONE_API_KEY", raising=False)
    retriever = RAGRetriever()

    with pytest.raises(ValueError, match="PINECONE_API_KEY belum diatur"):
        retriever.retrieve("Apa ciri INTJ?", top_k=3)


def run_custom_test(question: str, top_k: int = 5) -> int:
    try:
        documents = retrieve_context(question, top_k=top_k)
    except Exception as exc:
        print(f"Pencarian RAG gagal: {exc}")
        return 1

    print("\n=== TEKS RETRIEVAL ===")
    if not documents:
        print("Tidak ada dokumen relevan.")
        return 0
    for number, document in enumerate(documents, start=1):
        print(
            f"[SUMBER {number}] {document.source_pdf or '-'}, "
            f"halaman {document.book_page or '-'}, "
            f"skor {document.score:.4f}"
        )
        print(document.text)
        print()
    return 0


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Test RAG dengan pertanyaan custom.")
    parser.add_argument(
        "question",
        nargs="?",
        help="Pertanyaan RAG. Jika kosong, akan diminta secara interaktif.",
    )
    parser.add_argument("--top-k", type=int, default=5)
    args = parser.parse_args()

    question = args.question
    if not question:
        question = input("Masukkan pertanyaan RAG: ").strip()
    if not question:
        print("Pertanyaan tidak boleh kosong.")
        raise SystemExit(1)
    raise SystemExit(run_custom_test(question, args.top_k))
