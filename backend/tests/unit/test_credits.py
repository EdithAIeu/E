"""Credit ledger and trial rules tests."""

from uuid import UUID

import pytest

from app.services.credits_service import CreditEventType, CreditsService


ORG_ID = UUID("00000000-0000-0000-0000-000000000001")


def test_trial_subscription_is_thirty_days_and_price_is_1899() -> None:
    """The commercial rule remains explicit and auditable."""
    service = CreditsService(trial_credits=100, monthly_credits=500)
    subscription = service.ensure_subscription(ORG_ID)
    assert (subscription.trial_ends_at - subscription.trial_started_at).days == 30
    assert service.plan.price_cents == 1899
    assert service.plan.currency == "EUR"
    assert service.balance(ORG_ID) == 100


def test_credit_usage_cannot_make_balance_negative() -> None:
    """Usage is rejected before an overdrawn ledger entry is written."""
    service = CreditsService(trial_credits=10)
    service.ensure_subscription(ORG_ID)
    service.consume(ORG_ID, 4, "Une réponse RAG")
    assert service.balance(ORG_ID) == 6
    with pytest.raises(ValueError, match="insufficient credits"):
        service.consume(ORG_ID, 7, "Une réponse RAG")
    assert service.balance(ORG_ID) == 6
    assert [entry.event_type for entry in service.recent_entries(ORG_ID)] == [CreditEventType.USAGE, CreditEventType.TRIAL_GRANT]
