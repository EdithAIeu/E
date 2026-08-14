"""Tenant-scoped usage counters."""

from datetime import datetime, timezone

from fastapi import APIRouter, Depends

from app.dependencies import TenantContext, get_store, get_tenant_context
from app.schemas.usage import UsageOut

router = APIRouter(prefix="/usage", tags=["usage"])


@router.get("", response_model=UsageOut)
async def get_usage(context: TenantContext = Depends(get_tenant_context), store=Depends(get_store)) -> UsageOut:
    """Return counters computed from tenant-owned records, never browser values."""
    documents = store.list_documents(context.organization_id)
    agents = store.list_agents(context.organization_id)
    conversations = [conversation for conversation in store.conversations.values() if conversation.organization_id == context.organization_id]
    service = getattr(store, "credits_service", None)
    entries = [entry for entry in service.ledger if entry.organization_id == context.organization_id] if service else []
    credits_used = sum(abs(entry.amount) for entry in entries if entry.amount < 0)
    return UsageOut(
        credits_used=credits_used,
        interactions=sum(agent.total_interactions for agent in agents),
        documents=len(documents),
        agents=len(agents),
        storage_bytes=sum(document.file_size_bytes for document in documents),
        ledger_entries=len(entries),
        period_started_at=datetime.now(timezone.utc),
    )
