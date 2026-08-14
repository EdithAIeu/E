"""EdithAI control plane, isolated from tenant content routes."""

from fastapi import APIRouter, Depends

from app.dependencies import TenantContext, get_admin_context, get_store
from app.schemas.admin import AdminOverviewOut

router = APIRouter(prefix="/admin", tags=["admin"])


@router.get("/overview", response_model=AdminOverviewOut)
async def admin_overview(context: TenantContext = Depends(get_admin_context), store=Depends(get_store)) -> AdminOverviewOut:
    """Return platform counters for the verified EdithAI administrator."""
    service = getattr(store, "credits_service", None)
    return AdminOverviewOut(
        role=context.role,
        organization_id=str(context.organization_id),
        documents=len(store.documents),
        agents=len(store.agents),
        conversations=len(store.conversations),
        messages=len(store.messages),
        credit_ledger_entries=len(service.ledger) if service else 0,
        active_plans=[plan.code for plan in service.list_plans()] if service else [],
        unlimited_credits=True,
    )
