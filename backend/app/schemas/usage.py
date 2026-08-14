"""Usage and activity response schemas."""

from datetime import datetime

from pydantic import BaseModel


class UsageOut(BaseModel):
    """Tenant-scoped usage counters sourced from the server store."""

    credits_used: int
    interactions: int
    documents: int
    agents: int
    storage_bytes: int
    ledger_entries: int
    period_started_at: datetime
