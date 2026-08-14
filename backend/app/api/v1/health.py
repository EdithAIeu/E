"""Health endpoint."""

from fastapi import APIRouter

from app.config import get_settings
from app.schemas.common import HealthOut

router = APIRouter(tags=["health"])


@router.get("/health", response_model=HealthOut)
async def health() -> HealthOut:
    """Report configured service backends without leaking secrets."""
    settings = get_settings()
    llm_backend = "groq" if settings.groq_api_key else ("ollama" if settings.ollama_base_url else "deterministic-local")
    return HealthOut(status="ok", db=settings.store_mode, redis="configured", llm_backend=llm_backend)
