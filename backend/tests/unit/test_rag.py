"""RAG pipeline behavior tests."""

import pytest

from app.engine.rag_service import RAGService
from app.models.model_router import DeterministicAdapter
from app.services.store import MemoryStore
from app.dependencies import TenantContext


@pytest.mark.asyncio
async def test_rag_returns_chunk_from_connected_document(store: MemoryStore, tenant_a: TenantContext) -> None:
    """The answer cites the retrieved chunk from the connected document."""
    document = store.create_document(
        tenant_a,
        filename="policy.txt",
        original_filename="policy.txt",
        mime_type="text/plain",
        file_size_bytes=42,
        storage_path="/tmp/policy.txt",
    )
    records = store.vector_store.add_document_chunks(
        tenant_a.organization_id,
        document.id,
        [("La rétention des données est de trente jours.", 0)],
    )
    result = await RAGService(store.vector_store).answer(
        tenant_a.organization_id,
        [document.id],
        "Combien de jours de rétention ?",
        DeterministicAdapter(),
        "Réponds avec précision.",
        "test-model",
    )
    assert result.chunks[0][0].id == records[0].id
    assert "trente jours" in result.response.content
    assert result.trace[0]["step"] == "retrieval"
