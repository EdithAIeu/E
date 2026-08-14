"""Persistence adapters for the v0 business services."""

import json
import re
from dataclasses import dataclass, field
from datetime import datetime, timezone
from pathlib import Path
from typing import Any
from uuid import UUID, uuid4

from app.config import Settings
from app.dependencies import DEFAULT_ORG_ID, DEFAULT_USER_ID, TenantContext
from app.engine.vector_store import InMemoryVectorStore, VectorChunkRecord


def utcnow() -> datetime:
    """Return timezone-aware UTC time."""
    return datetime.now(timezone.utc)


def _parse_datetime(value: str | None) -> datetime:
    """Parse persisted timestamps while tolerating an incomplete local file."""
    if not value:
        return utcnow()
    parsed = datetime.fromisoformat(value)
    return parsed if parsed.tzinfo else parsed.replace(tzinfo=timezone.utc)


def _jsonable(value: Any) -> Any:
    """Convert dataclasses and UUID/timestamp values to JSON primitives."""
    if isinstance(value, UUID):
        return str(value)
    if isinstance(value, datetime):
        return value.isoformat()
    if hasattr(value, "__dataclass_fields__"):
        return {field_name: _jsonable(getattr(value, field_name)) for field_name in value.__dataclass_fields__}
    if isinstance(value, dict):
        return {str(key): _jsonable(item) for key, item in value.items()}
    if isinstance(value, (list, tuple, set)):
        return [_jsonable(item) for item in value]
    return value


@dataclass
class DocumentRecord:
    """Document entity used by the memory adapter."""

    id: UUID
    organization_id: UUID
    uploaded_by: UUID
    filename: str
    original_filename: str
    mime_type: str
    file_size_bytes: int
    storage_path: str
    status: str = "uploaded"
    privacy_scan_result: dict | None = None
    contains_pii: bool = False
    pii_types_found: list[str] = field(default_factory=list)
    sensitivity_level: str = "unknown"
    is_vectorized: bool = False
    total_chunks: int = 0
    created_at: datetime = field(default_factory=utcnow)


@dataclass
class AgentRecord:
    """Agent entity used by the memory adapter."""

    id: UUID
    organization_id: UUID
    created_by: UUID
    name: str
    slug: str
    persona_type: str
    system_prompt: str
    connected_documents: list[UUID]
    description: str | None = None
    model_id: str = "llama-4-scout"
    status: str = "active"
    total_interactions: int = 0
    created_at: datetime = field(default_factory=utcnow)


@dataclass
class ConversationRecord:
    """Conversation entity."""

    id: UUID
    organization_id: UUID
    agent_id: UUID
    user_id: UUID
    title: str | None = None
    status: str = "active"
    created_at: datetime = field(default_factory=utcnow)


@dataclass
class MessageRecord:
    """Message entity with auditable RAG metadata."""

    id: UUID
    conversation_id: UUID
    role: str
    content: str
    sources_used: list[dict] = field(default_factory=list)
    reasoning_trace: list[dict] = field(default_factory=list)
    model_used: str | None = None
    created_at: datetime = field(default_factory=utcnow)


class MemoryStore:
    """Tenant-scoped store with optional JSON durability for local development."""

    def __init__(self, persistence_path: str | Path | None = None) -> None:
        self.documents: dict[UUID, DocumentRecord] = {}
        self.agents: dict[UUID, AgentRecord] = {}
        self.conversations: dict[UUID, ConversationRecord] = {}
        self.messages: dict[UUID, MessageRecord] = {}
        self.vector_store = InMemoryVectorStore()
        self.processed_stripe_events: set[str] = set()
        self.credits_service = None
        self._persistence_path = Path(persistence_path) if persistence_path else None
        self._billing_snapshot: dict[str, Any] | None = None
        self._load()

    async def claim_stripe_event(self, event_id: str) -> bool:
        """Claim a webhook once; the database adapter overrides this durably."""
        if event_id in self.processed_stripe_events:
            return False
        self.processed_stripe_events.add(event_id)
        self._persist()
        return True

    async def connect(self) -> None:
        """Keep interface parity with DatabaseStore."""

    async def close(self) -> None:
        """Keep interface parity with DatabaseStore."""

    def seed_demo_workspace(self) -> None:
        """Install a useful local workspace for the development server.

        The seed is deliberately scoped to the explicit development tenant.
        It gives the UI something real to query without requiring Supabase,
        PostgreSQL, Ollama or a third-party model before the first launch.
        """
        if self.list_documents(DEFAULT_ORG_ID):
            return

        document_specs = [
            {
                "id": UUID("10000000-0000-0000-0000-000000000001"),
                "filename": "politique-confidentialite.txt",
                "mime_type": "text/plain",
                "file_size_bytes": 28500,
                "sensitivity_level": "internal",
                "contains_pii": False,
                "pii_types_found": [],
                "privacy_scan_result": {"contains_pii": False, "pii_types_found": [], "findings_count": 0},
                "chunks": [
                    "Politique de confidentialité EdithAI. Les documents restent isolés dans le workspace de l'organisation. Les échanges sont chiffrés en transit avec TLS et les secrets sont conservés côté serveur.",
                    "Les demandes d'accès, de rectification et de suppression sont traitées via le contact confidentialité. Les journaux de sécurité sont conservés pendant trente jours en environnement de démonstration.",
                    "Les traceurs optionnels sont désactivés par défaut. Le bandeau cookies propose un refus aussi simple que l'acceptation et mémorise uniquement la préférence locale.",
                ],
            },
            {
                "id": UUID("10000000-0000-0000-0000-000000000002"),
                "filename": "guide-onboarding-equipe.pdf",
                "mime_type": "application/pdf",
                "file_size_bytes": 1840000,
                "sensitivity_level": "confidential",
                "contains_pii": True,
                "pii_types_found": ["email"],
                "privacy_scan_result": {"contains_pii": True, "pii_types_found": ["email"], "findings_count": 1},
                "chunks": [
                    "Guide onboarding équipe. Chaque nouveau membre doit activer une authentification renforcée, vérifier son adresse professionnelle et suivre la formation de confidentialité.",
                    "Pour demander un accès, le responsable écrit à onboarding@edithai.eu avec le rôle, le workspace et la durée prévue. Les permissions suivent le principe du moindre privilège.",
                    "Un incident de sécurité doit être signalé immédiatement au responsable du workspace. Ne copiez jamais un token, un mot de passe ou un document sensible dans un canal public.",
                ],
            },
            {
                "id": UUID("10000000-0000-0000-0000-000000000003"),
                "filename": "registre-conformite.docx",
                "mime_type": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
                "file_size_bytes": 438000,
                "sensitivity_level": "internal",
                "contains_pii": False,
                "pii_types_found": [],
                "privacy_scan_result": {"contains_pii": False, "pii_types_found": [], "findings_count": 0},
                "chunks": [
                    "Registre de conformité. Chaque traitement documente sa finalité, sa base légale, les destinataires et sa durée de conservation.",
                    "Avant toute mise en production, vérifier les variables Stripe, les règles RLS, HTTPS, les sauvegardes et la procédure de notification d'incident.",
                ],
            },
        ]

        for spec in document_specs:
            chunks = spec.pop("chunks")
            document = DocumentRecord(
                id=spec.pop("id"),
                organization_id=DEFAULT_ORG_ID,
                uploaded_by=DEFAULT_USER_ID,
                original_filename=spec["filename"],
                storage_path=f"demo://{spec['filename']}",
                status="vectorized",
                is_vectorized=True,
                total_chunks=len(chunks),
                created_at=utcnow(),
                **spec,
            )
            self.documents[document.id] = document
            self.vector_store.add_document_chunks(
                DEFAULT_ORG_ID,
                document.id,
                [(content, index) for index, content in enumerate(chunks)],
            )

        agent_specs = [
            (UUID("20000000-0000-0000-0000-000000000001"), "Ops & conformité", "ops-conformite", "compliance", "Répond aux questions de conformité à partir des procédures internes.", "Tu es un agent de conformité précis et concis.", [UUID("10000000-0000-0000-0000-000000000001"), UUID("10000000-0000-0000-0000-000000000003")]),
            (UUID("20000000-0000-0000-0000-000000000002"), "Assistant RH", "assistant-rh", "hr", "Explique les règles d'onboarding et les politiques d'équipe.", "Tu es un assistant RH factuel, bienveillant et confidentiel.", [UUID("10000000-0000-0000-0000-000000000002")]),
        ]
        for agent_id, name, slug, persona_type, description, system_prompt, connected_documents in agent_specs:
            self.agents[agent_id] = AgentRecord(
                id=agent_id,
                organization_id=DEFAULT_ORG_ID,
                created_by=DEFAULT_USER_ID,
                name=name,
                slug=slug,
                persona_type=persona_type,
                system_prompt=system_prompt,
                connected_documents=connected_documents,
                description=description,
                model_id="deterministic-local",
                total_interactions=0,
                created_at=utcnow(),
            )
        self._persist()

    def get_agent_by_reference(self, organization_id: UUID, reference: str) -> AgentRecord:
        """Resolve either a UUID or a human-readable agent slug."""
        reference = {"agent-ops": "ops-conformite", "agent-hr": "assistant-rh"}.get(reference, reference)
        try:
            return self.get_agent(organization_id, UUID(reference))
        except (ValueError, KeyError):
            agent = next((item for item in self.list_agents(organization_id) if item.slug == reference), None)
            if agent is None:
                raise KeyError("agent not found")
            return agent

    def _visible(self, organization_id: UUID, record) -> bool:
        return record.organization_id == organization_id

    def create_document(self, context: TenantContext, **values) -> DocumentRecord:
        """Create a tenant-owned document."""
        document = DocumentRecord(id=uuid4(), organization_id=context.organization_id, uploaded_by=context.user_id, **values)
        self.documents[document.id] = document
        self._persist()
        return document

    def list_documents(self, organization_id: UUID) -> list[DocumentRecord]:
        """List only documents belonging to the requested tenant."""
        return [d for d in self.documents.values() if self._visible(organization_id, d)]

    def get_document(self, organization_id: UUID, document_id: UUID) -> DocumentRecord:
        """Get a visible document or raise a uniform error."""
        document = self.documents.get(document_id)
        if not document or not self._visible(organization_id, document):
            raise KeyError("document not found")
        return document

    def create_agent(self, context: TenantContext, **values) -> AgentRecord:
        """Create a tenant-owned agent."""
        agent = AgentRecord(id=uuid4(), organization_id=context.organization_id, created_by=context.user_id, **values)
        self.agents[agent.id] = agent
        self._persist()
        return agent

    def list_agents(self, organization_id: UUID) -> list[AgentRecord]:
        """List only visible agents."""
        return [a for a in self.agents.values() if self._visible(organization_id, a)]

    def get_agent(self, organization_id: UUID, agent_id: UUID) -> AgentRecord:
        """Get a visible agent."""
        agent = self.agents.get(agent_id)
        if not agent or not self._visible(organization_id, agent):
            raise KeyError("agent not found")
        return agent

    def get_or_create_conversation(self, context: TenantContext, agent_id: UUID) -> ConversationRecord:
        """Return the latest active conversation for this user and agent."""
        existing = [
            c for c in self.conversations.values()
            if c.organization_id == context.organization_id and c.agent_id == agent_id and c.user_id == context.user_id and c.status == "active"
        ]
        if existing:
            return sorted(existing, key=lambda conversation: conversation.created_at)[-1]
        conversation = ConversationRecord(uuid4(), context.organization_id, agent_id, context.user_id)
        self.conversations[conversation.id] = conversation
        self._persist()
        return conversation

    def list_conversations(self, organization_id: UUID, agent_id: UUID) -> list[ConversationRecord]:
        """List conversations for an agent in one organization."""
        return [c for c in self.conversations.values() if c.organization_id == organization_id and c.agent_id == agent_id]

    def get_conversation(self, organization_id: UUID, conversation_id: UUID) -> ConversationRecord:
        """Get a tenant-visible conversation."""
        conversation = self.conversations.get(conversation_id)
        if not conversation or conversation.organization_id != organization_id:
            raise KeyError("conversation not found")
        return conversation

    def add_message(self, **values) -> MessageRecord:
        """Persist a message."""
        message = MessageRecord(id=uuid4(), **values)
        self.messages[message.id] = message
        self._persist()
        return message

    def list_messages(self, conversation_id: UUID) -> list[MessageRecord]:
        """List messages in insertion order."""
        return sorted((m for m in self.messages.values() if m.conversation_id == conversation_id), key=lambda m: m.created_at)

    def restore_billing(self, service) -> None:
        """Attach the credit service and restore its durable local snapshot."""
        self.credits_service = service
        service.restore_state(self._billing_snapshot)

    def _load(self) -> None:
        """Load only the local application state file, never secrets."""
        if not self._persistence_path or not self._persistence_path.exists():
            return
        try:
            payload = json.loads(self._persistence_path.read_text(encoding="utf-8"))
            self._billing_snapshot = payload.get("billing")
            for item in payload.get("documents", []):
                record = DocumentRecord(
                    id=UUID(item["id"]), organization_id=UUID(item["organization_id"]), uploaded_by=UUID(item["uploaded_by"]),
                    filename=item["filename"], original_filename=item["original_filename"], mime_type=item["mime_type"],
                    file_size_bytes=int(item["file_size_bytes"]), storage_path=item["storage_path"], status=item.get("status", "uploaded"),
                    privacy_scan_result=item.get("privacy_scan_result"), contains_pii=bool(item.get("contains_pii", False)),
                    pii_types_found=list(item.get("pii_types_found", [])), sensitivity_level=item.get("sensitivity_level", "unknown"),
                    is_vectorized=bool(item.get("is_vectorized", False)), total_chunks=int(item.get("total_chunks", 0)),
                    created_at=_parse_datetime(item.get("created_at")),
                )
                self.documents[record.id] = record
            for item in payload.get("agents", []):
                record = AgentRecord(
                    id=UUID(item["id"]), organization_id=UUID(item["organization_id"]), created_by=UUID(item["created_by"]),
                    name=item["name"], slug=item["slug"], persona_type=item["persona_type"], system_prompt=item["system_prompt"],
                    connected_documents=[UUID(value) for value in item.get("connected_documents", [])], description=item.get("description"),
                    model_id=item.get("model_id", "llama-4-scout"), status=item.get("status", "active"),
                    total_interactions=int(item.get("total_interactions", 0)), created_at=_parse_datetime(item.get("created_at")),
                )
                self.agents[record.id] = record
            for item in payload.get("conversations", []):
                record = ConversationRecord(
                    id=UUID(item["id"]), organization_id=UUID(item["organization_id"]), agent_id=UUID(item["agent_id"]),
                    user_id=UUID(item["user_id"]), title=item.get("title"), status=item.get("status", "active"),
                    created_at=_parse_datetime(item.get("created_at")),
                )
                self.conversations[record.id] = record
            for item in payload.get("messages", []):
                record = MessageRecord(
                    id=UUID(item["id"]), conversation_id=UUID(item["conversation_id"]), role=item["role"], content=item["content"],
                    sources_used=list(item.get("sources_used", [])), reasoning_trace=list(item.get("reasoning_trace", [])),
                    model_used=item.get("model_used"), created_at=_parse_datetime(item.get("created_at")),
                )
                self.messages[record.id] = record
            for item in payload.get("chunks", []):
                self.vector_store.chunks.append(VectorChunkRecord(
                    id=UUID(item["id"]), document_id=UUID(item["document_id"]), organization_id=UUID(item["organization_id"]),
                    content=item["content"], embedding=list(item.get("embedding", [])), chunk_index=int(item["chunk_index"]),
                    metadata=dict(item.get("metadata", {})),
                ))
            self.processed_stripe_events = set(payload.get("processed_stripe_events", []))
        except (OSError, ValueError, KeyError, TypeError, json.JSONDecodeError):
            # A corrupt local state must not prevent the API from starting.
            self.documents.clear(); self.agents.clear(); self.conversations.clear(); self.messages.clear()
            self.vector_store.chunks.clear(); self.processed_stripe_events.clear(); self._billing_snapshot = None

    def _persist(self) -> None:
        """Atomically persist local records so refreshes do not erase work."""
        if not self._persistence_path:
            return
        self._persistence_path.parent.mkdir(parents=True, exist_ok=True)
        payload = {
            "documents": [_jsonable(record) for record in self.documents.values()],
            "agents": [_jsonable(record) for record in self.agents.values()],
            "conversations": [_jsonable(record) for record in self.conversations.values()],
            "messages": [_jsonable(record) for record in self.messages.values()],
            "chunks": [_jsonable(record) for record in self.vector_store.chunks],
            "processed_stripe_events": sorted(self.processed_stripe_events),
            "billing": self.credits_service.export_state() if self.credits_service is not None else self._billing_snapshot,
        }
        temporary = self._persistence_path.with_suffix(".tmp")
        temporary.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")
        temporary.replace(self._persistence_path)


class DatabaseStore(MemoryStore):
    """SQLAlchemy-backed store boundary.

    The memory implementation remains the canonical business contract. This
    adapter initializes an async engine and is intentionally conservative in
    v0; the Alembic migration is the source of truth for the full database.
    """

    def __init__(self, settings: Settings) -> None:
        super().__init__()
        self.settings = settings
        self.engine = None

    async def connect(self) -> None:
        """Connect to PostgreSQL and keep the engine available for v1 services."""
        from sqlalchemy.ext.asyncio import create_async_engine

        self.engine = create_async_engine(self.settings.database_url, pool_pre_ping=True)

    async def close(self) -> None:
        """Dispose the async database engine."""
        if self.engine is not None:
            await self.engine.dispose()

    async def claim_stripe_event(self, event_id: str) -> bool:
        """Atomically claim a Stripe event across application restarts."""
        if self.engine is None:
            return await super().claim_stripe_event(event_id)
        from sqlalchemy import text

        async with self.engine.begin() as connection:
            result = await connection.execute(
                text("INSERT INTO processed_webhook_events (event_id) VALUES (:event_id) ON CONFLICT DO NOTHING RETURNING event_id"),
                {"event_id": event_id},
            )
            return result.scalar() is not None
