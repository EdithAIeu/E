"""Tenant-scoped vector storage abstraction."""

from dataclasses import dataclass
from uuid import UUID, uuid4

from app.engine.embedding_service import EmbeddingService


@dataclass
class VectorChunkRecord:
    """Stored vector chunk used by the memory adapter and RAG service."""

    id: UUID
    document_id: UUID
    organization_id: UUID
    content: str
    embedding: list[float]
    chunk_index: int
    metadata: dict[str, str]


class InMemoryVectorStore:
    """A testable vector store with explicit organization filtering."""

    def __init__(self, embedding_service: EmbeddingService | None = None) -> None:
        self.embedding_service = embedding_service or EmbeddingService()
        self.chunks: list[VectorChunkRecord] = []

    def add_document_chunks(
        self,
        organization_id: UUID,
        document_id: UUID,
        chunks: list[tuple[str, int]],
    ) -> list[VectorChunkRecord]:
        """Add chunks and return records with stable IDs."""
        records = [
            VectorChunkRecord(
                id=uuid4(),
                document_id=document_id,
                organization_id=organization_id,
                content=content,
                embedding=self.embedding_service.embed(content),
                chunk_index=index,
                metadata={"chunk_index": str(index)},
            )
            for content, index in chunks
        ]
        self.chunks.extend(records)
        return records

    def search(
        self,
        organization_id: UUID,
        query: str,
        document_ids: list[UUID] | None = None,
        match_count: int = 8,
    ) -> list[tuple[VectorChunkRecord, float]]:
        """Search only chunks visible to the organization and linked documents."""
        query_embedding = self.embedding_service.embed(query)
        allowed = set(document_ids or [])
        scored = []
        for chunk in self.chunks:
            if chunk.organization_id != organization_id:
                continue
            if allowed and chunk.document_id not in allowed:
                continue
            score = self.embedding_service.cosine(query_embedding, chunk.embedding)
            scored.append((chunk, score))
        scored.sort(key=lambda item: item[1], reverse=True)
        return scored[:match_count]
