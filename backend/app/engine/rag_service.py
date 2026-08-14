"""Retrieval-augmented generation service."""

import re
from uuid import UUID

from app.engine.hybrid_reasoning import HybridReasoning, HybridResult
from app.engine.vector_store import InMemoryVectorStore
from app.models.base_adapter import BaseModelAdapter


class RAGService:
    """Build context, call the hybrid pipeline and expose cited chunks."""

    def __init__(self, vector_store: InMemoryVectorStore, reasoning: HybridReasoning | None = None) -> None:
        self.vector_store = vector_store
        self.reasoning = reasoning or HybridReasoning()

    async def answer(
        self,
        organization_id: UUID,
        document_ids: list[UUID],
        query: str,
        adapter: BaseModelAdapter,
        system_prompt: str,
        model: str,
    ) -> HybridResult:
        """Retrieve tenant-scoped chunks and generate a cited answer."""
        query_terms = _terms(query)
        retrieved = [
            item for item in self.vector_store.search(organization_id, query, document_ids)
            if query_terms.intersection(_terms(item[0].content))
        ]
        context = "\n\n".join(
            f"[Source {index + 1}] {chunk.content}" for index, (chunk, _) in enumerate(retrieved)
        )
        return await self.reasoning.run(query, context, retrieved, adapter, system_prompt, model)


_STOPWORDS = {"avec", "dans", "pour", "quelle", "quels", "quel", "les", "des", "une", "notre", "votre", "est", "sur", "that", "what", "the", "from"}


def _terms(value: str) -> set[str]:
    """Return content words used to prevent unrelated RAG citations."""
    return {term for term in re.findall(r"[a-zàâçéèêëîïôûùüÿœæ]{4,}", value.lower()) if term not in _STOPWORDS}
