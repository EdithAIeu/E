"""Vault API schemas."""

from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, Field


class PrivacyScanOut(BaseModel):
    """PII findings exposed by the privacy scanner."""

    contains_pii: bool
    pii_types_found: list[str] = Field(default_factory=list)
    findings_count: int = 0


class DocumentOut(BaseModel):
    """Document resource returned by the Vault endpoints."""

    id: UUID
    filename: str
    original_filename: str
    mime_type: str
    file_size_bytes: int
    status: str
    privacy_scan_result: PrivacyScanOut | None = None
    contains_pii: bool
    pii_types_found: list[str]
    sensitivity_level: str
    is_vectorized: bool
    total_chunks: int
    created_at: datetime


class DocumentListOut(BaseModel):
    """Explicit list response schema."""

    items: list[DocumentOut]
