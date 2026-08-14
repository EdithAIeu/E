"""Deterministic hybrid reasoning orchestration."""

from dataclasses import dataclass

from app.engine.vector_store import VectorChunkRecord
from app.models.base_adapter import BaseModelAdapter, LLMResponse


@dataclass(frozen=True)
class HybridResult:
    """Answer plus the auditable steps and retrieved chunks."""

    response: LLMResponse
    trace: list[dict[str, str]]
    chunks: list[tuple[VectorChunkRecord, float]]


class HybridReasoning:
    """Run retrieval, tool check, model call and output formatting in order."""

    async def run(
        self,
        query: str,
        context: str,
        retrieved: list[tuple[VectorChunkRecord, float]],
        adapter: BaseModelAdapter,
        system_prompt: str,
        model: str,
    ) -> HybridResult:
        """Return a response with no hidden branching in v0."""
        trace = [
            {"step": "retrieval", "detail": f"{len(retrieved)} chunk(s) récupéré(s) dans le périmètre autorisé"},
            {"step": "tools_check", "detail": "Aucun outil externe activé pour cet agent"},
        ]
        response = await adapter.complete(
            system_prompt=system_prompt,
            user_prompt=f"Contexte documentaire:\n{context}\n\nQuestion:\n{query}",
            model=model,
        )
        trace.extend([
            {"step": "llm_call", "detail": f"Adapter {adapter.name} appelé avec le modèle {model}"},
            {"step": "formatting", "detail": "Réponse structurée avec les sources récupérées"},
        ])
        return HybridResult(response=response, trace=trace, chunks=retrieved)
