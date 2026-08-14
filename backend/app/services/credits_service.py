"""Credit ledger and subscription rules for edithAI."""

from dataclasses import dataclass, field, replace
from datetime import datetime, timedelta, timezone
from enum import StrEnum
from typing import Any, Callable
from uuid import UUID, uuid4


class CreditEventType(StrEnum):
    """Supported ledger events."""

    TRIAL_GRANT = "trial_grant"
    MONTHLY_GRANT = "monthly_grant"
    USAGE = "usage"
    MANUAL_ADJUSTMENT = "manual_adjustment"
    PACK_PURCHASE = "pack_purchase"


@dataclass(frozen=True)
class BillingPlan:
    """A monthly subscription plan."""

    code: str
    name: str
    price_cents: int
    currency: str
    trial_days: int
    monthly_credits: int
    multiplier: str
    description: str
    features: tuple[str, ...]


@dataclass(frozen=True)
class CreditPack:
    """One-off credit pack sold through hosted checkout."""

    code: str
    credits: int
    price_cents: int
    currency: str


@dataclass(frozen=True)
class CreditLedgerEntry:
    """Immutable balance movement for auditability."""

    id: UUID
    organization_id: UUID
    event_type: CreditEventType
    amount: int
    description: str
    reference_id: str | None
    created_at: datetime


@dataclass
class SubscriptionState:
    """Current subscription state for one organization."""

    organization_id: UUID
    plan_code: str = "premium"
    status: str = "trialing"
    trial_started_at: datetime = field(default_factory=lambda: datetime.now(timezone.utc))
    trial_ends_at: datetime = field(default_factory=lambda: datetime.now(timezone.utc) + timedelta(days=30))
    current_period_ends_at: datetime | None = None


PREMIUM_PLAN = BillingPlan(
    code="premium",
    name="EdithAI Premium",
    price_cents=1899,
    currency="EUR",
    trial_days=30,
    monthly_credits=200,
    multiplier="2× Normal",
    description="Le workspace complet pour démarrer avec vos agents privés.",
    features=("200 crédits par mois", "Vault souverain", "Agents RAG illimités", "Trace des sources"),
)

EXTRA_PLAN = BillingPlan(
    code="extra",
    name="EdithAI Extra",
    price_cents=3499,
    currency="EUR",
    trial_days=0,
    monthly_credits=300,
    multiplier="3× Normal",
    description="Le palier d’upgrade pour les équipes qui utilisent EdithAI chaque jour.",
    features=("300 crédits par mois", "Tout Premium", "Modèles avancés", "File de traitement prioritaire"),
)

MAX_PLAN = BillingPlan(
    code="max",
    name="EdithAI MAX",
    price_cents=7999,
    currency="EUR",
    trial_days=0,
    monthly_credits=2000,
    multiplier="10× Premium",
    description="Le maximum de capacité pour industrialiser vos agents souverains.",
    features=("2 000 crédits par mois", "Tout Extra", "Contexte étendu", "Support prioritaire"),
)

CREDIT_PACKS = (
    CreditPack("credits-100", 100, 499, "EUR"),
    CreditPack("credits-500", 500, 1999, "EUR"),
    CreditPack("credits-1500", 1500, 4999, "EUR"),
)


class CreditsService:
    """Manage tenant-scoped credits without hidden side effects."""

    def __init__(
        self,
        trial_credits: int | None = None,
        monthly_credits: int | None = None,
        trial_days: int = 30,
        monthly_price_cents: int = 1899,
        normal_credits: int = 100,
        premium_credits: int = 200,
        extra_credits: int = 300,
        max_credits: int = 2000,
        on_change: Callable[[], None] | None = None,
    ) -> None:
        """Initialize configurable quotas while preserving product defaults."""
        if trial_days <= 0 or monthly_price_cents <= 0:
            raise ValueError("trial_days and monthly_price_cents must be greater than zero")
        self.normal_credits = normal_credits
        self.trial_days = trial_days
        self.trial_credits = trial_credits if trial_credits is not None else premium_credits
        premium = replace(PREMIUM_PLAN, monthly_credits=monthly_credits or premium_credits, trial_days=trial_days, price_cents=monthly_price_cents)
        extra = replace(EXTRA_PLAN, monthly_credits=extra_credits, trial_days=0)
        maximum = replace(MAX_PLAN, monthly_credits=max_credits, trial_days=0)
        self.plans: dict[str, BillingPlan] = {plan.code: plan for plan in (premium, extra, maximum)}
        self.subscriptions: dict[UUID, SubscriptionState] = {}
        self.subscription_index: dict[str, UUID] = {}
        self.ledger: list[CreditLedgerEntry] = []
        self._on_change = on_change

    @property
    def plan(self) -> BillingPlan:
        """Return the default Premium plan."""
        return self.plans[PREMIUM_PLAN.code]

    def list_plans(self) -> list[BillingPlan]:
        """Return plans in ascending price order."""
        return sorted(self.plans.values(), key=lambda plan: plan.price_cents)

    def list_credit_packs(self) -> tuple[CreditPack, ...]:
        """Return available one-off credit packs."""
        return CREDIT_PACKS

    def ensure_subscription(self, organization_id: UUID) -> SubscriptionState:
        """Create a Premium trial subscription exactly once."""
        subscription = self.subscriptions.get(organization_id)
        if subscription:
            return subscription
        now = datetime.now(timezone.utc)
        subscription = SubscriptionState(
            organization_id=organization_id,
            plan_code=PREMIUM_PLAN.code,
            trial_started_at=now,
            trial_ends_at=now + timedelta(days=self.plan.trial_days),
        )
        self.subscriptions[organization_id] = subscription
        if self.trial_credits:
            self.grant_trial_credits(organization_id, self.trial_credits)
        return subscription

    def grant_trial_credits(self, organization_id: UUID, amount: int) -> CreditLedgerEntry:
        """Grant the initial trial quota once."""
        if amount <= 0:
            raise ValueError("trial credits must be greater than zero")
        self.subscriptions.setdefault(organization_id, SubscriptionState(organization_id=organization_id))
        if any(entry.organization_id == organization_id and entry.event_type == CreditEventType.TRIAL_GRANT for entry in self.ledger):
            raise ValueError("trial credits have already been granted")
        return self._append(organization_id, CreditEventType.TRIAL_GRANT, amount, "Crédits inclus dans l'essai gratuit de 30 jours", None)

    def grant_monthly_credits(self, organization_id: UUID, amount: int, reference_id: str) -> CreditLedgerEntry:
        """Grant the monthly quota after a successful billing cycle."""
        if amount <= 0:
            raise ValueError("monthly credits must be greater than zero")
        existing = next((entry for entry in self.ledger if entry.reference_id == reference_id and entry.event_type == CreditEventType.MONTHLY_GRANT), None)
        if existing:
            return existing
        return self._append(organization_id, CreditEventType.MONTHLY_GRANT, amount, "Crédits mensuels de l'abonnement", reference_id)

    def grant_pack_credits(self, organization_id: UUID, amount: int, reference_id: str) -> CreditLedgerEntry:
        """Grant one-off credits after a verified payment webhook."""
        if amount <= 0:
            raise ValueError("pack credits must be greater than zero")
        existing = next((entry for entry in self.ledger if entry.reference_id == reference_id and entry.event_type == CreditEventType.PACK_PURCHASE), None)
        if existing:
            return existing
        return self._append(organization_id, CreditEventType.PACK_PURCHASE, amount, "Crédits achetés", reference_id)

    def activate_plan(self, organization_id: UUID, plan_code: str, subscription_id: str | None = None) -> SubscriptionState:
        """Attach a verified Checkout subscription to an organization."""
        if plan_code not in self.plans:
            raise ValueError("unknown billing plan")
        subscription = self.ensure_subscription(organization_id)
        subscription.plan_code = plan_code
        subscription.status = "trialing" if self.plans[plan_code].trial_days > 0 else "active"
        if self.plans[plan_code].trial_days == 0:
            subscription.trial_ends_at = datetime.now(timezone.utc)
        if subscription_id:
            self.subscription_index[subscription_id] = organization_id
        self._notify()
        return subscription

    def organization_for_subscription(self, subscription_id: str) -> UUID | None:
        """Resolve a Stripe subscription to its tenant."""
        return self.subscription_index.get(subscription_id)

    def cancel_subscription(self, subscription_id: str) -> None:
        """Mark a verified Stripe subscription as canceled."""
        organization_id = self.organization_for_subscription(subscription_id)
        if organization_id is not None and organization_id in self.subscriptions:
            self.subscriptions[organization_id].status = "canceled"
            self._notify()

    def consume(self, organization_id: UUID, amount: int, description: str, reference_id: str | None = None) -> CreditLedgerEntry:
        """Consume credits atomically at the ledger boundary."""
        if amount <= 0:
            raise ValueError("usage must be greater than zero")
        if self.balance(organization_id) < amount:
            raise ValueError("insufficient credits")
        return self._append(organization_id, CreditEventType.USAGE, -amount, description, reference_id)

    def balance(self, organization_id: UUID) -> int:
        """Return the current tenant balance."""
        return sum(entry.amount for entry in self.ledger if entry.organization_id == organization_id)

    def recent_entries(self, organization_id: UUID, limit: int = 20) -> list[CreditLedgerEntry]:
        """Return newest tenant entries first."""
        entries = [entry for entry in self.ledger if entry.organization_id == organization_id]
        # Preserve append order as the final tie-breaker when two events share
        # the same clock tick on a fast local process.
        return list(reversed(entries))[:limit]

    def _append(self, organization_id: UUID, event_type: CreditEventType, amount: int, description: str, reference_id: str | None) -> CreditLedgerEntry:
        entry = CreditLedgerEntry(uuid4(), organization_id, event_type, amount, description, reference_id, datetime.now(timezone.utc))
        self.ledger.append(entry)
        self._notify()
        return entry

    def export_state(self) -> dict[str, Any]:
        """Return a JSON-serializable snapshot for the local durable adapter."""
        return {
            "subscriptions": {
                str(organization_id): {
                    "plan_code": subscription.plan_code,
                    "status": subscription.status,
                    "trial_started_at": subscription.trial_started_at.isoformat(),
                    "trial_ends_at": subscription.trial_ends_at.isoformat(),
                    "current_period_ends_at": subscription.current_period_ends_at.isoformat() if subscription.current_period_ends_at else None,
                }
                for organization_id, subscription in self.subscriptions.items()
            },
            "subscription_index": {key: str(value) for key, value in self.subscription_index.items()},
            "ledger": [
                {
                    "id": str(entry.id),
                    "organization_id": str(entry.organization_id),
                    "event_type": entry.event_type.value,
                    "amount": entry.amount,
                    "description": entry.description,
                    "reference_id": entry.reference_id,
                    "created_at": entry.created_at.isoformat(),
                }
                for entry in self.ledger
            ],
        }

    def restore_state(self, snapshot: dict[str, Any] | None) -> None:
        """Restore a previously persisted snapshot without emitting new events."""
        if not snapshot:
            return

        def parse_datetime(value: str | None) -> datetime | None:
            return datetime.fromisoformat(value) if value else None

        self.subscriptions = {}
        for organization_id, values in snapshot.get("subscriptions", {}).items():
            self.subscriptions[UUID(organization_id)] = SubscriptionState(
                organization_id=UUID(organization_id),
                plan_code=values.get("plan_code", "premium"),
                status=values.get("status", "trialing"),
                trial_started_at=parse_datetime(values.get("trial_started_at")) or datetime.now(timezone.utc),
                trial_ends_at=parse_datetime(values.get("trial_ends_at")) or datetime.now(timezone.utc),
                current_period_ends_at=parse_datetime(values.get("current_period_ends_at")),
            )
        self.subscription_index = {key: UUID(value) for key, value in snapshot.get("subscription_index", {}).items()}
        self.ledger = [
            CreditLedgerEntry(
                id=UUID(item["id"]),
                organization_id=UUID(item["organization_id"]),
                event_type=CreditEventType(item["event_type"]),
                amount=int(item["amount"]),
                description=item["description"],
                reference_id=item.get("reference_id"),
                created_at=datetime.fromisoformat(item["created_at"]),
            )
            for item in snapshot.get("ledger", [])
        ]

    def _notify(self) -> None:
        """Notify a durable store after a successful ledger mutation."""
        if self._on_change:
            self._on_change()
