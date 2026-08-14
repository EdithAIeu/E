"""Shared API schemas."""

from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field


class SourceUsed(BaseModel):
    """A document chunk cited by an assistant answer."""

    document_id: UUID
    chunk_id: UUID
    excerpt: str


class ReasoningStep(BaseModel):
    """One deterministic step of the hybrid reasoning pipeline."""

    step: str
    detail: str


class HealthOut(BaseModel):
    """Service health response."""

    status: str
    db: str
    redis: str
    llm_backend: str


class Timestamped(BaseModel):
    """Base response fields."""

    model_config = ConfigDict(from_attributes=True)
    id: UUID
    created_at: datetime
