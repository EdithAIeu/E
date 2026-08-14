"""FastAPI application entry point for edithAI."""

from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware

from app.api.v1.agents import router as agents_router
from app.api.v1.admin import router as admin_router
from app.api.v1.chat import router as chat_router
from app.api.v1.health import router as health_router
from app.api.v1.billing import router as billing_router
from app.api.v1.web import router as web_router
from app.api.v1.vault import router as vault_router
from app.api.v1.usage import router as usage_router
from app.config import get_settings
from app.services.store import DatabaseStore, MemoryStore
from app.services.credits_service import CreditsService


@asynccontextmanager
async def lifespan(application: FastAPI):
    """Create and dispose the selected persistence adapter."""
    settings = get_settings()
    if settings.store_mode == "database":
        store = DatabaseStore(settings)
        await store.connect()
    else:
        persistence_path = Path(settings.data_dir) / "edithai-state.json" if settings.environment in {"local", "development"} else None
        store = MemoryStore(persistence_path=persistence_path)
        if settings.allow_dev_auth and settings.environment in {"local", "development"}:
            store.seed_demo_workspace()
    credits_service = CreditsService(
        trial_credits=settings.trial_credits,
        monthly_credits=settings.monthly_credits,
        trial_days=settings.trial_days,
        monthly_price_cents=settings.monthly_price_cents,
        normal_credits=settings.normal_credits,
        premium_credits=settings.premium_credits,
        extra_credits=settings.extra_credits,
        max_credits=settings.max_credits,
        on_change=store._persist,
    )
    if hasattr(store, "restore_billing"):
        store.restore_billing(credits_service)
    else:
        store.credits_service = credits_service
    application.state.store = store
    yield
    await store.close()


settings = get_settings()
app = FastAPI(title="edithAI API", version="0.1.0", lifespan=lifespan)


@app.middleware("http")
async def security_headers(request: Request, call_next):
    """Apply conservative transport and browser protections to every response."""
    response = await call_next(request)
    response.headers.setdefault("X-Content-Type-Options", "nosniff")
    response.headers.setdefault("X-Frame-Options", "DENY")
    response.headers.setdefault("Referrer-Policy", "strict-origin-when-cross-origin")
    response.headers.setdefault("Permissions-Policy", "camera=(), microphone=(), geolocation=(), payment=(self)")
    response.headers.setdefault("Cache-Control", "no-store")
    if settings.environment not in {"local", "development"}:
        response.headers.setdefault("Strict-Transport-Security", "max-age=31536000; includeSubDomains")
    return response


app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.app_url, "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.include_router(health_router, prefix="/api/v1")
app.include_router(billing_router, prefix="/api/v1")
app.include_router(web_router, prefix="/api/v1")
app.include_router(vault_router, prefix="/api/v1")
app.include_router(agents_router, prefix="/api/v1")
app.include_router(admin_router, prefix="/api/v1")
app.include_router(chat_router, prefix="/api/v1")
app.include_router(usage_router, prefix="/api/v1")
