"""Agent endpoints."""

from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status

from app.dependencies import TenantContext, get_store, get_tenant_context
from app.schemas.agent import AgentCreate, AgentOut
from app.services.agent_service import AgentService

router = APIRouter(prefix="/agents", tags=["agents"])


def to_agent_out(agent) -> AgentOut:
    """Map an internal agent entity to its public representation."""
    return AgentOut(
        id=agent.id,
        name=agent.name,
        slug=agent.slug,
        persona_type=agent.persona_type,
        description=agent.description,
        system_prompt=agent.system_prompt,
        model_id=agent.model_id,
        connected_documents=agent.connected_documents,
        status=agent.status,
        total_interactions=agent.total_interactions,
        created_at=agent.created_at,
    )


@router.post("", response_model=AgentOut, status_code=status.HTTP_201_CREATED)
async def create_agent(payload: AgentCreate, context: TenantContext = Depends(get_tenant_context), store=Depends(get_store)) -> AgentOut:
    """Create a generic tenant-scoped agent."""
    try:
        return to_agent_out(AgentService(store).create(context, payload))
    except (ValueError, KeyError) as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@router.get("", response_model=list[AgentOut])
async def list_agents(context: TenantContext = Depends(get_tenant_context), store=Depends(get_store)) -> list[AgentOut]:
    """List tenant agents."""
    return [to_agent_out(agent) for agent in store.list_agents(context.organization_id)]


@router.get("/{agent_id}", response_model=AgentOut)
async def get_agent(agent_id: str, context: TenantContext = Depends(get_tenant_context), store=Depends(get_store)) -> AgentOut:
    """Get one tenant-visible agent."""
    try:
        return to_agent_out(store.get_agent_by_reference(context.organization_id, agent_id))
    except KeyError as exc:
        raise HTTPException(status_code=404, detail="agent not found") from exc
