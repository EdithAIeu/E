"""Administrator-only response schemas."""

from pydantic import BaseModel


class AdminOverviewOut(BaseModel):
    """Operational counters that never expose document contents."""

    role: str
    organization_id: str
    documents: int
    agents: int
    conversations: int
    messages: int
    credit_ledger_entries: int
    active_plans: list[str]
    unlimited_credits: bool
