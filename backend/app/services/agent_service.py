"""Agent CRUD service."""

import re

from app.dependencies import TenantContext
from app.schemas.agent import AgentCreate, ALLOWED_PERSONAS
from app.services.store import MemoryStore


class AgentService:
    """Validate and create generic tenant-scoped agents."""

    def __init__(self, store: MemoryStore) -> None:
        self.store = store

    def create(self, context: TenantContext, payload: AgentCreate):
        """Create an agent and reject references to another tenant's documents."""
        if payload.persona_type not in ALLOWED_PERSONAS:
            raise ValueError("persona_type is not supported")
        for document_id in payload.connected_documents:
            self.store.get_document(context.organization_id, document_id)
        slug = re.sub(r"[^a-z0-9]+", "-", payload.name.lower()).strip("-") or "agent"
        existing = {agent.slug for agent in self.store.list_agents(context.organization_id)}
        base_slug = slug
        suffix = 2
        while slug in existing:
            slug = f"{base_slug}-{suffix}"
            suffix += 1
        return self.store.create_agent(
            context,
            name=payload.name,
            slug=slug,
            persona_type=payload.persona_type,
            system_prompt=payload.system_prompt,
            connected_documents=payload.connected_documents,
            description="Agent gÃ©nÃ©rique prÃªt Ã  travailler avec votre contexte privÃ©.",
            model_id=payload.model_id,
        )
