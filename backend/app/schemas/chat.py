"""Chat API schemas."""

from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, Field

from app.schemas.common import ReasoningStep, SourceUsed


class MessageCreate(BaseModel):
    """User message payload."""

    content: str = Field(min_length=1, max_length=20_000)


class MessageOut(BaseModel):
    """Assistant or user message with auditable RAG metadata."""

    id: UUID
    conversation_id: UUID
    role: str
    content: str
    sources_used: list[SourceUsed]
    reasoning_trace: list[ReasoningStep]
    model_used: str | None = None
    created_at: datetime


class ConversationOut(BaseModel):
    """Conversation resource."""

    id: UUID
    agent_id: UUID
    title: str | None = None
    status: str
    created_at: datetime


class MessageListOut(BaseModel):
    """Explicit list response schema."""

    items: list[MessageOut]
