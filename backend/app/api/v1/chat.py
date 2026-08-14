"""Chat endpoints."""

from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException

from app.config import get_settings
from app.dependencies import TenantContext, get_store, get_tenant_context
from app.schemas.chat import ConversationOut, MessageCreate, MessageListOut, MessageOut
from app.schemas.common import ReasoningStep, SourceUsed
from app.services.chat_service import ChatService

router = APIRouter(prefix="/chat", tags=["chat"])


def to_message_out(message) -> MessageOut:
    """Map a message record to the cited public schema."""
    return MessageOut(
        id=message.id,
        conversation_id=message.conversation_id,
        role=message.role,
        content=message.content,
        sources_used=[SourceUsed.model_validate(source) for source in message.sources_used],
        reasoning_trace=[ReasoningStep.model_validate(step) for step in message.reasoning_trace],
        model_used=message.model_used,
        created_at=message.created_at,
    )


@router.post("/{agent_id}/messages", response_model=MessageOut)
async def send_message(agent_id: str, payload: MessageCreate, context: TenantContext = Depends(get_tenant_context), store=Depends(get_store)) -> MessageOut:
    """Send a message to an agent and return its auditable answer."""
    try:
        agent = store.get_agent_by_reference(context.organization_id, agent_id)
        return to_message_out(await ChatService(store, get_settings()).send(context, agent.id, payload))
    except KeyError as exc:
        raise HTTPException(status_code=404, detail="agent not found") from exc
    except ValueError as exc:
        if str(exc) == "insufficient credits":
            raise HTTPException(status_code=402, detail="Crédits insuffisants") from exc
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@router.get("/{agent_id}/conversations", response_model=list[ConversationOut])
async def list_conversations(agent_id: str, context: TenantContext = Depends(get_tenant_context), store=Depends(get_store)) -> list[ConversationOut]:
    """List conversations for an agent."""
    try:
        agent = store.get_agent_by_reference(context.organization_id, agent_id)
    except KeyError as exc:
        raise HTTPException(status_code=404, detail="agent not found") from exc
    return [ConversationOut.model_validate(conversation.__dict__) for conversation in store.list_conversations(context.organization_id, agent.id)]


@router.get("/conversations/{conversation_id}/messages", response_model=MessageListOut)
async def list_messages(conversation_id: UUID, context: TenantContext = Depends(get_tenant_context), store=Depends(get_store)) -> MessageListOut:
    """List messages for a tenant-visible conversation."""
    try:
        store.get_conversation(context.organization_id, conversation_id)
    except KeyError as exc:
        raise HTTPException(status_code=404, detail="conversation not found") from exc
    return MessageListOut(items=[to_message_out(message) for message in store.list_messages(conversation_id)])
