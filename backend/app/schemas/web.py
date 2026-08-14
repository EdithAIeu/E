"""Schemas for the safe web extraction console."""

from pydantic import BaseModel, Field, HttpUrl


class WebExtractRequest(BaseModel):
    """Validated public URL submitted by a tenant."""

    url: HttpUrl
    max_links: int = Field(default=50, ge=1, le=100)


class WebExtractOut(BaseModel):
    """Normalized content returned to the web workspace."""

    url: str
    title: str
    markdown: str
    links: list[str]
    content_type: str
    elapsed_ms: int
    provider: str
