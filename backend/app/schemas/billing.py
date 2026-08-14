"""Billing and credit API schemas."""

from datetime import datetime

from pydantic import BaseModel


class CreditBalanceOut(BaseModel):
    """Current credit and subscription state."""

    balance: int
    plan_code: str
    plan_name: str
    price_cents: int
    currency: str
    status: str
    trial_ends_at: datetime
    trial_credits: int | None
    monthly_credits: int | None
    unlimited: bool = False


class PlanOut(BaseModel):
    """Paid subscription plan shown in the pricing UI."""

    code: str
    name: str
    price_cents: int
    currency: str
    trial_days: int
    monthly_credits: int
    multiplier: str
    description: str
    features: tuple[str, ...]

    model_config = {"from_attributes": True}


class CreditPackOut(BaseModel):
    """One-off credit pack."""

    code: str
    credits: int
    price_cents: int
    currency: str

    model_config = {"from_attributes": True}


class CheckoutCreate(BaseModel):
    """Validated checkout intent; prices are resolved server-side."""

    purchase_type: str
    product_code: str


class CheckoutSessionOut(BaseModel):
    """Hosted payment session URL."""

    checkout_url: str
    session_id: str
    provider: str
    mode: str


class CreditLedgerEntryOut(BaseModel):
    """Public ledger entry."""

    event_type: str
    amount: int
    description: str
    reference_id: str | None
    created_at: datetime

    model_config = {"from_attributes": True}


class CreditLedgerOut(BaseModel):
    """Credit balance with recent movements."""

    balance: int
    entries: list[CreditLedgerEntryOut]
