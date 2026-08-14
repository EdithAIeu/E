"""Hybrid reasoning trace tests."""

import pytest

from app.engine.hybrid_reasoning import HybridReasoning
from app.engine.vector_store import VectorChunkRecord
from app.models.model_router import DeterministicAdapter
from uuid import UUID


@pytest.mark.asyncio
async def test_hybrid_reasoning_has_fixed_auditable_steps() -> None:
    """The v0 pipeline exposes retrieval, tools, model and formatting steps."""
    chunk = VectorChunkRecord(UUID(int=1), UUID(int=2), UUID(int=3), "source", [1.0], 0, {})
    result = await HybridReasoning().run(
        "question", "source", [(chunk, 1.0)], DeterministicAdapter(), "system", "model"
    )
    assert [step["step"] for step in result.trace] == ["retrieval", "tools_check", "llm_call", "formatting"]
    assert result.response.model == "model"
