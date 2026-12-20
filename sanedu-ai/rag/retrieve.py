from dataclasses import dataclass
import os
from typing import Any, Protocol

from dotenv import load_dotenv
from pinecone import EmbedQuery, Pinecone

load_dotenv()


@dataclass(frozen=True)
class RAGDocument:
    id: str
    score: float
    text: str
    source_pdf: str
    book_page: str
    row_index: int


class DocumentIndex(Protocol):
    def search(
        self,
        *,
        namespace: str,
        score_by: Any,
        top_k: int,
        include_fields: list[str],
    ) -> Any: ...


class RAGRetriever:
    def __init__(
        self,
        index_name: str | None = None,
        namespace: str | None = None,
        api_key: str | None = None,
        timeout: float | None = None,
    ) -> None:
        self.index_name = index_name or os.getenv("PINECONE_INDEX_NAME", "sanedu-rag")
        self.namespace = namespace or os.getenv("PINECONE_NAMESPACE", "sanedu")
        resolved_timeout = timeout
        if resolved_timeout is None:
            resolved_timeout = float(os.getenv("PINECONE_TIMEOUT", "10"))
        if resolved_timeout <= 0:
            raise ValueError("Timeout Pinecone harus lebih dari 0 detik.")
        self.timeout = resolved_timeout
        if not self.namespace.strip():
            raise ValueError("PINECONE_NAMESPACE tidak boleh kosong.")
        self._api_key = api_key
        self._index: Any | None = None

    def _get_index(self) -> Any:
        if self._index is None:
            api_key = self._api_key or os.getenv("PINECONE_API_KEY")
            if not api_key:
                raise ValueError("PINECONE_API_KEY belum diatur.")
            self._index = Pinecone(api_key=api_key).Index(self.index_name)
        return self._index

    def retrieve(self, question: str, top_k: int = 5) -> list[RAGDocument]:
        if not question or not question.strip():
            raise ValueError("Pertanyaan RAG tidak boleh kosong.")
        if top_k <= 0:
            raise ValueError("top_k harus lebih dari 0.")

        index = self._get_index()
        response = index.documents.search(
            namespace=self.namespace,
            top_k=top_k,
            timeout=self.timeout,
            score_by=[
                EmbedQuery(
                    query=question.strip(),
                    field="chunk_text",
                )
            ],
            include_fields=[
                "chunk_text",
                "source_pdf",
                "book_page",
                "row_index",
            ],
        )

        documents: list[RAGDocument] = []
        for match in response.matches:
            text = str(getattr(match, "chunk_text", "") or "").strip()
            if not text:
                continue
            raw_row_index = getattr(match, "row_index", 0)
            try:
                row_index = int(raw_row_index)
            except (TypeError, ValueError):
                row_index = 0
            documents.append(RAGDocument(
                id=str(getattr(match, "id", "") or ""),
                score=float(getattr(match, "score", 0.0) or 0.0),
                text=text,
                source_pdf=str(getattr(match, "source_pdf", "") or ""),
                book_page=str(getattr(match, "book_page", "") or ""),
                row_index=row_index,
            ))
        return documents


def retrieve_context(
    question: str,
    top_k: int = 5,
    *,
    index_name: str | None = None,
    namespace: str | None = None,
    timeout: float | None = None,
) -> list[RAGDocument]:
    return RAGRetriever(
        index_name=index_name,
        namespace=namespace,
        timeout=timeout,
    ).retrieve(question, top_k)
