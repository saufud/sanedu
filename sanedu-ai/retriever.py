"""Sumber konteks jurusan yang bisa ditukar lewat env, untuk evaluasi F-09.

    RETRIEVER_BACKEND=json      (default) lookup major_recommendation_mapping.json
                                lewat major_mapping, tanpa vector DB.
    RETRIEVER_BACKEND=pinecone  pencarian semantik rag.retrieve.retrieve_context.

Keduanya memenuhi protokol Retriever: retrieve(query, top_k) -> list[ContextDoc].
Pakai build_query() agar kedua backend menerima query yang sama saat dibandingkan.

Backend json membaca nama minat dan bakat (atau mapping_id) dari teks query,
mis. "Investigative x Matematika Logic" atau "INVESTIGATIVE_MATEMATIKA_LOGIC".
Kode satu huruf (R, I, ...) sengaja tidak dikenali di teks bebas karena ambigu.

Skor antar-backend TIDAK setara: lihat metadata["score_type"]. Backend json
selalu memberi 1.0 ("exact_match", cocok persis di mapping), sedangkan pinecone
memberi cosine similarity ("cosine_similarity") yang bergantung pada model embedding.
Jangan membandingkan atau menggabungkan skor dari dua backend secara langsung.
"""

from __future__ import annotations

import logging
import os
import re
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any, Callable, Iterable, Optional, Protocol, runtime_checkable

from major_mapping import (
    _BAKAT_ALIASES,
    _MINAT_ALIASES,
    _UNMAPPED,
    STATUS_BELUM_ADA_BAB,
    MajorIndex,
    _key,
    recommend,
)

try:
    from dotenv import load_dotenv
except ImportError:  # backend json tetap jalan tanpa python-dotenv
    pass
else:
    load_dotenv()

BACKEND_ENV = "RETRIEVER_BACKEND"
MAPPING_PATH_ENV = "MAJOR_MAPPING_PATH"
DS_OUTPUTS_ENV = "SANEDU_DS_OUTPUTS"
MAPPING_FILENAME = "major_recommendation_mapping.json"
BACKENDS = ("json", "pinecone")
DEFAULT_BACKEND = "json"
SCORE_TYPE_EXACT_MATCH = "exact_match"
SCORE_TYPE_COSINE = "cosine_similarity"

logger = logging.getLogger(__name__)


@dataclass(frozen=True)
class ContextDoc:
    """Satu potong konteks. metadata["score_type"] menjelaskan arti score;
    skor dengan score_type berbeda tidak bisa dibandingkan."""

    text: str
    source: str
    score: float
    metadata: dict[str, Any] = field(default_factory=dict)


@runtime_checkable
class Retriever(Protocol):
    name: str

    def retrieve(self, query: str, top_k: int = 5) -> list[ContextDoc]: ...


def _check_args(query: str, top_k: int) -> None:
    if not query or not query.strip():
        raise ValueError("Query retriever tidak boleh kosong.")
    if top_k <= 0:
        raise ValueError("top_k harus lebih dari 0.")


def build_query(minat_top: Iterable[str], bakat_top: Iterable[str]) -> str:
    """Query yang sama untuk kedua backend, mis. 'Minat Investigative; bakat Matematika Logic'."""
    return f"Minat {', '.join(minat_top)}; bakat {', '.join(bakat_top)}"


def _find_aliases(text: str, aliases: dict[str, object]) -> list[object]:
    """Nilai alias yang muncul utuh di text, urut posisi kemunculan. Alias terpanjang menang."""
    padded = f" {text} "
    hits: list[tuple[int, object]] = []
    taken: list[tuple[int, int]] = []
    for alias in sorted(aliases, key=len, reverse=True):
        if len(alias) < 2:
            continue
        for m in re.finditer(f" {re.escape(alias)} ", padded):
            span = (m.start() + 1, m.end() - 1)  # tanpa spasi pembatas
            if any(s < span[1] and span[0] < e for s, e in taken):
                continue
            taken.append(span)
            hits.append((m.start(), aliases[alias]))
    seen: list[object] = []
    for _, v in sorted(hits, key=lambda h: h[0]):
        if v not in seen:
            seen.append(v)
    return seen


def parse_query(query: str) -> tuple[list[str], list[str]]:
    """Teks query -> (minat, bakat) nama bab. Bakat tanpa bab (Musical) jadi 'Musical'."""
    text = _key(query)
    minat = [str(v) for v in _find_aliases(text, _MINAT_ALIASES)]
    bakat = ["Musical" if v is _UNMAPPED else str(v) for v in _find_aliases(text, _BAKAT_ALIASES)]
    return minat, bakat


def _default_mapping_path() -> Optional[Path]:
    env = os.getenv(MAPPING_PATH_ENV)
    if env:
        return Path(env)
    ds = os.getenv(DS_OUTPUTS_ENV)
    base = Path(ds) if ds else Path(__file__).resolve().parent.parent / "sanedu-ds" / "outputs"
    path = base / MAPPING_FILENAME
    return path if path.exists() else None


class JsonLookupRetriever:
    """Konfigurasi 1: lookup jurusan dari output DS, tanpa vector DB.

    Skor selalu 1.0 dengan score_type "exact_match".

    retrieve() melempar ValueError bila query tidak memuat minat atau bakat yang
    dikenali (masalah input). Bila minat dan bakat dikenali tetapi kombinasinya
    tidak punya jurusan di mapping (mis. bakat Musical yang belum punya bab),
    hasilnya [] dan dicatat di log level INFO.
    """

    name = "json"

    def __init__(self, index: Optional[MajorIndex] = None, mapping_path: str | Path | None = None) -> None:
        self._index = index
        self._mapping_path = Path(mapping_path) if mapping_path else None

    @property
    def index(self) -> MajorIndex:
        if self._index is None:
            path = self._mapping_path or _default_mapping_path()
            if path is None or not path.exists():
                raise FileNotFoundError(
                    f"{MAPPING_FILENAME} tidak ditemukan. Atur {MAPPING_PATH_ENV} atau {DS_OUTPUTS_ENV}."
                )
            self._index = MajorIndex.from_file(path)
        return self._index

    def retrieve(self, query: str, top_k: int = 5) -> list[ContextDoc]:
        _check_args(query, top_k)
        minat, bakat = parse_query(query)
        missing = [label for label, found in (("minat", minat), ("bakat", bakat)) if not found]
        if missing:
            raise ValueError(
                f"Query tidak dikenali: {' dan '.join(missing)} tidak ditemukan di {query!r}. "
                "Sebut nama minat (mis. Investigative) dan bakat (mis. Matematika Logic), "
                "atau mapping_id seperti INVESTIGATIVE_MATEMATIKA_LOGIC."
            )
        lookup = recommend(minat, bakat, self.index)

        docs: list[ContextDoc] = []
        seen: set[str] = set()
        for combo in lookup["combinations"]:
            if combo["status"] == STATUS_BELUM_ADA_BAB:
                continue
            for mj in combo["majors"]:
                name = (mj["major_name"] or "").strip()
                if not name or name.lower() in seen:
                    continue
                seen.add(name.lower())
                reason = (mj.get("reason") or "").strip()
                docs.append(ContextDoc(
                    text=(f"Jurusan: {name}\nKombinasi: {combo['minat']} x {combo['bakat']}"
                          + (f"\nAlasan: {reason}" if reason else "")),
                    source=mj.get("source_reference") or MAPPING_FILENAME,
                    score=1.0,
                    metadata={
                        "backend": self.name,
                        "score_type": SCORE_TYPE_EXACT_MATCH,
                        "mapping_id": combo["mapping_id"],
                        "minat": combo["minat"],
                        "bakat": combo["bakat"],
                        "major_name": name,
                        "recommendation_id": mj.get("recommendation_id"),
                        "recommendation_number": mj.get("recommendation_number"),
                    },
                ))
                if len(docs) >= top_k:
                    return docs
        if not docs:
            logger.info("Kombinasi minat %s x bakat %s tidak ada di mapping; hasil kosong.", minat, bakat)
        return docs


class PineconeRetriever:
    """Konfigurasi 2: bungkus rag.retrieve.retrieve_context. Pinecone baru diimpor saat retrieve().

    Skor adalah cosine similarity dari Pinecone (score_type "cosine_similarity"),
    tidak setara dengan skor 1.0 backend json.
    """

    name = "pinecone"

    def __init__(self, retrieve_fn: Optional[Callable[..., list]] = None, **retrieve_kwargs: Any) -> None:
        self._retrieve_fn = retrieve_fn
        self._retrieve_kwargs = retrieve_kwargs

    def retrieve(self, query: str, top_k: int = 5) -> list[ContextDoc]:
        _check_args(query, top_k)
        fn = self._retrieve_fn
        if fn is None:
            from rag.retrieve import retrieve_context
            fn = retrieve_context
        return [
            ContextDoc(
                text=d.text,
                source=d.source_pdf,
                score=float(d.score),
                metadata={"backend": self.name, "score_type": SCORE_TYPE_COSINE, "id": d.id, "book_page": d.book_page, "row_index": d.row_index},
            )
            for d in fn(query, top_k, **self._retrieve_kwargs)
        ]


def get_retriever(backend: Optional[str] = None) -> Retriever:
    """Pilih backend dari argumen atau env RETRIEVER_BACKEND (default json)."""
    choice = (backend or os.getenv(BACKEND_ENV) or DEFAULT_BACKEND).strip().lower()
    if choice == "json":
        return JsonLookupRetriever()
    if choice == "pinecone":
        return PineconeRetriever()
    raise ValueError(f"{BACKEND_ENV} tidak dikenal: {choice!r}. Pilihan: {', '.join(BACKENDS)}.")
