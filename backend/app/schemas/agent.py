"""Agent API schemas."""

from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, Field


ALLOWED_PERSONAS = {
    "sales", "support", "coding", "accounting", "logistics", "hr",
    "compliance", "marketing", "custom",
}


class AgentCreate(BaseModel):
    """Validated generic agent creation payload."""

    name: str = Field(min_length=1, max_length=255)
    persona_type: str = Field(default="custom", min_length=1, max_length=100)
    system_prompt: str = Field(min_length=1, max_length=20_000)
    connected_documents: list[UUID] = Field(default_factory=list)
    model_id: str = Field(default="llama-4-scout", max_length=100)


class AgentOut(BaseModel):
    """Agent resource."""

    id: UUID
    name: str
    slug: str
    persona_type: str
    description: str | None = None
    system_prompt: str
    model_id: str
    connected_documents: list[UUID]
    status: str
    total_interactions: int
    created_at: datetime
