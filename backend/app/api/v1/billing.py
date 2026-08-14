"""Subscription, credit and hosted-checkout endpoints."""

from typing import Any

from fastapi import APIRouter, Depends, Header, HTTPException, Request, status

from app.config import get_settings
from app.dependencies import TenantContext, get_store, get_tenant_context
from app.schemas.billing import (
    CheckoutCreate,
    CheckoutSessionOut,
    CreditBalanceOut,
    CreditLedgerEntryOut,
    CreditLedgerOut,
    CreditPackOut,
    PlanOut,
)

router = APIRouter(prefix="/billing", tags=["billing"])


def get_credits_service(store):
    """Reuse one credit ledger per application process."""
    if not hasattr(store, "credits_service"):
        from app.services.credits_service import CreditsService

        settings = get_settings()
        store.credits_service = CreditsService(
            trial_credits=settings.trial_credits,
            monthly_credits=settings.monthly_credits,
            trial_days=settings.trial_days,
            monthly_price_cents=settings.monthly_price_cents,
            normal_credits=settings.normal_credits,
            premium_credits=settings.premium_credits,
            extra_credits=settings.extra_credits,
            max_credits=settings.max_credits,
        )
    return store.credits_service


@router.get("/plans", response_model=list[PlanOut])
async def list_plans(store=Depends(get_store)) -> list[PlanOut]:
    """List paid plans for the pricing UI."""
    service = get_credits_service(store)
    return [PlanOut.model_validate(plan) for plan in service.list_plans()]


@router.get("/credit-packs", response_model=list[CreditPackOut])
async def list_credit_packs(store=Depends(get_store)) -> list[CreditPackOut]:
    """List one-off credit packs."""
    service = get_credits_service(store)
    return [CreditPackOut.model_validate(pack) for pack in service.list_credit_packs()]


@router.get("/credits", response_model=CreditBalanceOut)
async def get_credit_balance(context: TenantContext = Depends(get_tenant_context), store=Depends(get_store)) -> CreditBalanceOut:
    """Return the current tenant balance and subscription terms."""
    service = get_credits_service(store)
    if context.role == "admin":
        return CreditBalanceOut(
            balance=2_147_483_647,
            plan_code="admin",
            plan_name="EdithAI Admin",
            price_cents=0,
            currency="EUR",
            status="active",
            trial_ends_at=service.ensure_subscription(context.organization_id).trial_ends_at,
            trial_credits=None,
            monthly_credits=None,
            unlimited=True,
        )
    subscription = service.ensure_subscription(context.organization_id)
    plan = service.plans.get(subscription.plan_code, service.plan)
    return CreditBalanceOut(
        balance=service.balance(context.organization_id),
        plan_code=plan.code,
        plan_name=plan.name,
        price_cents=plan.price_cents,
        currency=plan.currency,
        status=subscription.status,
        trial_ends_at=subscription.trial_ends_at,
        trial_credits=service.trial_credits,
        monthly_credits=plan.monthly_credits,
        unlimited=False,
    )


@router.get("/credits/ledger", response_model=CreditLedgerOut)
async def get_credit_ledger(context: TenantContext = Depends(get_tenant_context), store=Depends(get_store)) -> CreditLedgerOut:
    """Return recent tenant credit movements."""
    service = get_credits_service(store)
    return CreditLedgerOut(
        balance=service.balance(context.organization_id),
        entries=[CreditLedgerEntryOut.model_validate(entry) for entry in service.recent_entries(context.organization_id)],
    )


@router.post("/checkout", response_model=CheckoutSessionOut)
async def create_checkout(payload: CheckoutCreate, context: TenantContext = Depends(get_tenant_context), store=Depends(get_store)) -> CheckoutSessionOut:
    """Create a hosted Stripe Checkout session without handling card data."""
    settings = get_settings()
    if context.role == "admin":
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Le compte administrateur n’a pas besoin de paiement")
    service = get_credits_service(store)
    valid_products = {plan.code for plan in service.list_plans()} | {pack.code for pack in service.list_credit_packs()}
    if payload.product_code not in valid_products:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Produit de facturation inconnu")
    if payload.purchase_type not in {"subscription", "payment"}:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Type de paiement invalide")
    if not settings.stripe_secret_key:
        return CheckoutSessionOut(
            checkout_url=f"{settings.app_url}/facturation?checkout=demo&product={payload.product_code}",
            session_id="demo_checkout",
            provider="demo",
            mode=payload.purchase_type,
        )
    try:
        import stripe

        stripe.api_key = settings.stripe_secret_key
        price_id = _stripe_price_id(settings, payload.product_code)
        if not price_id:
            raise HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail="Prix Stripe non configuré pour ce produit")
        is_subscription = payload.purchase_type == "subscription"
        params: dict[str, Any] = {
            "mode": "subscription" if is_subscription else "payment",
            "line_items": [{"price": price_id, "quantity": 1}],
            "success_url": f"{settings.app_url}/facturation?checkout=success&session_id={{CHECKOUT_SESSION_ID}}",
            "cancel_url": f"{settings.app_url}/facturation?checkout=cancelled",
            "client_reference_id": str(context.organization_id),
            "metadata": {"organization_id": str(context.organization_id), "product_code": payload.product_code},
        }
        if is_subscription:
            plan = service.plans.get(payload.product_code)
            params["subscription_data"] = {"metadata": {"organization_id": str(context.organization_id), "product_code": payload.product_code}}
            if plan and plan.trial_days > 0:
                params["subscription_data"]["trial_period_days"] = plan.trial_days
                params["subscription_data"]["trial_settings"] = {"end_behavior": {"missing_payment_method": "cancel"}}
        session = stripe.checkout.Session.create(**params)
        return CheckoutSessionOut(checkout_url=session.url, session_id=session.id, provider="stripe", mode=session.mode)
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(status_code=status.HTTP_502_BAD_GATEWAY, detail="Le service de paiement est momentanément indisponible") from exc


@router.post("/webhooks/stripe", status_code=status.HTTP_204_NO_CONTENT)
async def stripe_webhook(request: Request, stripe_signature: str | None = Header(default=None, alias="Stripe-Signature"), store=Depends(get_store)) -> None:
    """Verify and deduplicate Stripe events before applying business changes."""
    settings = get_settings()
    if not settings.stripe_webhook_secret:
        raise HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail="Webhook Stripe non configuré")
    try:
        import stripe

        event = stripe.Webhook.construct_event(await request.body(), stripe_signature or "", settings.stripe_webhook_secret)
    except Exception as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Signature webhook invalide") from exc
    event_id = str(event["id"])
    if not await store.claim_stripe_event(event_id):
        return
    _apply_stripe_event(store, event)


def _apply_stripe_event(store, event: dict) -> None:
    """Apply verified Stripe events to the tenant-scoped v0 ledger."""
    service = get_credits_service(store)
    event_type = event.get("type")
    payload = event.get("data", {}).get("object", {})
    metadata = payload.get("metadata", {}) or {}
    organization_id = _organization_id(metadata.get("organization_id") or payload.get("client_reference_id"))
    product_code = metadata.get("product_code")

    if event_type == "checkout.session.completed" and organization_id and product_code:
        if product_code in service.plans:
            service.activate_plan(organization_id, product_code, payload.get("subscription"))
        else:
            pack = next((item for item in service.list_credit_packs() if item.code == product_code), None)
            if pack:
                service.grant_pack_credits(organization_id, pack.credits, str(event.get("id")))
    elif event_type == "invoice.paid":
        subscription_id = payload.get("subscription")
        organization_id = service.organization_for_subscription(subscription_id) if subscription_id else organization_id
        if organization_id:
            subscription = service.ensure_subscription(organization_id)
            plan = service.plans.get(subscription.plan_code, service.plan)
            subscription.status = "active"
            service.grant_monthly_credits(organization_id, plan.monthly_credits, str(event.get("id")))
    elif event_type == "customer.subscription.deleted" and payload.get("id"):
        service.cancel_subscription(payload["id"])


def _organization_id(value: str | None):
    """Parse a tenant UUID from trusted Stripe metadata."""
    if not value:
        return None
    try:
        from uuid import UUID

        return UUID(value)
    except (TypeError, ValueError):
        return None


def _stripe_price_id(settings, product_code: str) -> str | None:
    """Resolve server-side Stripe price IDs; clients never submit prices."""
    return {
        "premium": settings.stripe_price_premium,
        "extra": settings.stripe_price_extra,
        "max": settings.stripe_price_max,
        "credits-100": settings.stripe_price_credits_100,
        "credits-500": settings.stripe_price_credits_500,
        "credits-1500": settings.stripe_price_credits_1500,
    }.get(product_code)
