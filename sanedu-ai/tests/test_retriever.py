import json
import sys
import types

import pytest

from major_mapping import MajorIndex
from rag.retrieve import RAGDocument
from retriever import (
    ContextDoc,
    JsonLookupRetriever,
    PineconeRetriever,
    Retriever,
    build_query,
    get_retriever,
    parse_query,
)
from test_major_mapping import _fake_mapping


@pytest.fixture
def json_retriever():
    return JsonLookupRetriever(index=MajorIndex.from_mapping(_fake_mapping(per_combo=3)))


def _rag_doc(i: int) -> RAGDocument:
    return RAGDocument(id=f"doc-{i}", score=0.9 - i / 10, text=f"Teks {i}",
                       source_pdf="BUKU ENSIKLOPEDIA E 1.pdf", book_page=str(i), row_index=i)


# Protocol

def test_kedua_implementasi_memenuhi_protocol(json_retriever):
    assert isinstance(json_retriever, Retriever)
    assert isinstance(PineconeRetriever(retrieve_fn=lambda q, k: []), Retriever)


# Factory

@pytest.mark.parametrize("value, cls", [
    ("json", JsonLookupRetriever),
    ("pinecone", PineconeRetriever),
    (" Pinecone ", PineconeRetriever),
])
def test_factory_memilih_dari_env(monkeypatch, value, cls):
    monkeypatch.setenv("RETRIEVER_BACKEND", value)
    assert type(get_retriever()) is cls


def test_factory_default_json(monkeypatch):
    monkeypatch.delenv("RETRIEVER_BACKEND", raising=False)
    assert type(get_retriever()) is JsonLookupRetriever


def test_factory_argumen_mengalahkan_env(monkeypatch):
    monkeypatch.setenv("RETRIEVER_BACKEND", "json")
    assert type(get_retriever("pinecone")) is PineconeRetriever


def test_factory_menolak_backend_tak_dikenal(monkeypatch):
    monkeypatch.setenv("RETRIEVER_BACKEND", "chroma")
    with pytest.raises(ValueError, match="RETRIEVER_BACKEND tidak dikenal"):
        get_retriever()


def test_factory_pinecone_tidak_butuh_kunci_saat_dibuat(monkeypatch):
    monkeypatch.delenv("PINECONE_API_KEY", raising=False)
    get_retriever("pinecone")


# JsonLookupRetriever

def test_parse_query_nama_bab_dan_mapping_id():
    assert parse_query("Minat Investigative; bakat Matematika Logic") == (["Investigative"], ["Matematika Logic"])
    assert parse_query("INVESTIGATIVE_MATEMATIKA_LOGIC") == (["Investigative"], ["Matematika Logic"])
    assert parse_query(build_query(["Sosial", "Artistic"], ["Logic Math"])) == (
        ["Social", "Artistic"], ["Matematika Logic"])
    # Musical sementara dipetakan ke bab Linguistik (mapping DS), menunggu konfirmasi Sanedu
    assert parse_query("bakat Musical, minat Realistic") == (["Realistic"], ["Linguistik"])


def test_json_mengembalikan_jurusan_berurutan(json_retriever):
    docs = json_retriever.retrieve(build_query(["Investigative"], ["Matematika Logic"]), top_k=5)
    assert len(docs) == 3
    assert all(isinstance(d, ContextDoc) and d.score == 1.0 for d in docs)
    assert [d.metadata["recommendation_number"] for d in docs] == [1, 2, 3]
    assert {d.metadata["mapping_id"] for d in docs} == {"INVESTIGATIVE_MATEMATIKA_LOGIC"}
    assert docs[0].text.startswith("Jurusan: Jurusan INVESTIGATIVE_MATEMATIKA_LOGIC")
    assert docs[0].source == "Ensiklopedia"


def test_json_menghormati_top_k_dan_seri(json_retriever):
    docs = json_retriever.retrieve(build_query(["Realistic", "Social"], ["Spasial"]), top_k=4)
    assert len(docs) == 4
    assert [d.metadata["minat"] for d in docs] == ["Realistic"] * 3 + ["Social"]


def test_json_kosong_bila_kombinasi_tidak_ada_di_mapping(caplog):
    # Musical kini punya bab (Linguistik), jadi uji dengan mapping yang sengaja tanpa REALISTIC_SPASIAL
    data = _fake_mapping(per_combo=3)
    data["recommendations"] = [r for r in data["recommendations"] if r["mapping_id"] != "REALISTIC_SPASIAL"]
    retriever = JsonLookupRetriever(index=MajorIndex.from_mapping(data))
    with caplog.at_level("INFO", logger="retriever"):
        assert retriever.retrieve("minat Realistic bakat Spasial") == []
    assert "tidak ada di mapping" in caplog.text


@pytest.mark.parametrize("query, missing", [
    ("jurusan apa yang cocok?", "minat dan bakat"),
    ("minat Investigative saja", "bakat"),
    ("bakat Spasial saja", "minat"),
])
def test_json_menolak_query_tak_dikenali(json_retriever, query, missing):
    with pytest.raises(ValueError, match=f"Query tidak dikenali: {missing} tidak ditemukan"):
        json_retriever.retrieve(query)


def test_json_score_type_exact_match(json_retriever):
    docs = json_retriever.retrieve(build_query(["Investigative"], ["Matematika Logic"]))
    assert docs and all(d.metadata["score_type"] == "exact_match" for d in docs)


def test_json_validasi_argumen(json_retriever):
    with pytest.raises(ValueError, match="tidak boleh kosong"):
        json_retriever.retrieve("  ")
    with pytest.raises(ValueError, match="top_k"):
        json_retriever.retrieve("Realistic Spasial", top_k=0)


def test_json_memuat_file_mapping_secara_malas(tmp_path):
    path = tmp_path / "major_recommendation_mapping.json"
    path.write_text(json.dumps(_fake_mapping(per_combo=1)), encoding="utf-8")
    r = JsonLookupRetriever(mapping_path=path)
    assert r._index is None
    assert len(r.retrieve("Artistic Verbal")) == 1


def test_json_file_tidak_ada(tmp_path, monkeypatch):
    monkeypatch.setenv("MAJOR_MAPPING_PATH", str(tmp_path / "tidak_ada.json"))
    with pytest.raises(FileNotFoundError, match="MAJOR_MAPPING_PATH"):
        JsonLookupRetriever().retrieve("Artistic Verbal")


# PineconeRetriever (mock, tanpa internet atau kunci)

def test_pinecone_membungkus_hasil_rag():
    calls = []

    def fake(query, top_k, **kwargs):
        calls.append((query, top_k, kwargs))
        return [_rag_doc(1), _rag_doc(2)]

    r = PineconeRetriever(retrieve_fn=fake, namespace="uji")
    docs = r.retrieve("Apa ciri Investigative?", top_k=2)

    assert calls == [("Apa ciri Investigative?", 2, {"namespace": "uji"})]
    assert docs[0] == ContextDoc(
        text="Teks 1", source="BUKU ENSIKLOPEDIA E 1.pdf", score=pytest.approx(0.8),
        metadata={"backend": "pinecone", "score_type": "cosine_similarity", "id": "doc-1", "book_page": "1", "row_index": 1},
    )
    assert len(docs) == 2


def test_pinecone_default_memanggil_retrieve_context_saat_dipakai(monkeypatch):
    calls = []
    fake_module = types.ModuleType("rag.retrieve")
    fake_module.retrieve_context = lambda q, k, **kw: calls.append((q, k)) or [_rag_doc(0)]
    monkeypatch.setitem(sys.modules, "rag.retrieve", fake_module)

    r = PineconeRetriever()
    assert calls == []
    docs = r.retrieve("Realistic Spasial", top_k=1)
    assert calls == [("Realistic Spasial", 1)]
    assert docs[0].source == "BUKU ENSIKLOPEDIA E 1.pdf"


def test_pinecone_validasi_sebelum_memanggil_rag():
    def boom(*a, **kw):
        raise AssertionError("tidak boleh dipanggil")

    r = PineconeRetriever(retrieve_fn=boom)
    with pytest.raises(ValueError):
        r.retrieve("")
    with pytest.raises(ValueError):
        r.retrieve("Realistic", top_k=0)
