"""Chat service connecting an agent to the RAG pipeline."""

from app.config import Settings
from app.dependencies import TenantContext
from app.engine.rag_service import RAGService
from app.models.model_router import ModelRouter
from app.schemas.chat import MessageCreate
from app.services.store import MemoryStore


class ChatService:
    """Persist conversation turns and expose auditable answer metadata."""

    def __init__(self, store: MemoryStore, settings: Settings) -> None:
        self.store = store
        self.settings = settings
        self.rag = RAGService(store.vector_store)
        self.router = ModelRouter(settings)

    async def send(self, context: TenantContext, agent_id, payload: MessageCreate):
        """Answer a message using only the agent's connected documents."""
        agent = self.store.get_agent(context.organization_id, agent_id)
        conversation = self.store.get_or_create_conversation(context, agent.id)
        credits_service = getattr(self.store, "credits_service", None)
        if credits_service is not None and context.role != "admin":
            credits_service.ensure_subscription(context.organization_id)
            if credits_service.balance(context.organization_id) < self.settings.credits_per_interaction:
                raise ValueError("insufficient credits")
        self.store.add_message(conversation_id=conversation.id, role="user", content=payload.content)
        result = await self.rag.answer(
            context.organization_id,
            agent.connected_documents,
            payload.content,
            self.router.get_adapter(),
            agent.system_prompt,
            agent.model_id,
        )
        if credits_service is not None and context.role != "admin":
            credits_service.consume(
                context.organization_id,
                self.settings.credits_per_interaction,
                "Interaction RAG",
                str(conversation.id),
            )
        sources = [
            {"document_id": chunk.document_id, "chunk_id": chunk.id, "excerpt": chunk.content[:400]}
            for chunk, _score in result.chunks
        ]
        message = self.store.add_message(
            conversation_id=conversation.id,
            role="assistant",
            content=result.response.content,
            sources_used=sources,
            reasoning_trace=result.trace,
            model_used=result.response.model,
        )
        agent.total_interactions += 1
        return message
