"""Application configuration."""

from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Runtime configuration loaded from environment variables."""

    app_url: str = "http://localhost:3000"
    backend_url: str = "http://localhost:8000"
    environment: str = "production"
    allow_dev_auth: bool = False
    dev_auth_role: str = "member"
    admin_emails: str = ""
    database_url: str = "postgresql+asyncpg://edithai:edithai_pwd@localhost:5432/edithai"
    redis_url: str = "redis://localhost:6379/0"
    # Empty by default: the deterministic local adapter must work without a
    # separate Ollama process. Operators can opt into Ollama explicitly.
    ollama_base_url: str | None = None
    groq_api_key: str | None = None
    allow_remote_llm: bool = False
    supabase_jwt_secret: str | None = None
    default_llm_model: str = "llama-4-scout"
    default_embedding_model: str = "local-hash-1536"
    encryption_key: str = "change-me-in-development"
    max_upload_size_mb: int = 50
    store_mode: str = "memory"
    data_dir: str = "./data"
    trial_days: int = 30
    monthly_price_cents: int = 1899
    trial_credits: int | None = None
    monthly_credits: int | None = None
    normal_credits: int = 100
    premium_credits: int = 200
    extra_credits: int = 300
    max_credits: int = 2000
    credits_per_interaction: int = 1
    stripe_secret_key: str | None = None
    stripe_webhook_secret: str | None = None
    stripe_price_premium: str | None = None
    stripe_price_extra: str | None = None
    stripe_price_max: str | None = None
    stripe_price_credits_100: str | None = None
    stripe_price_credits_500: str | None = None
    stripe_price_credits_1500: str | None = None

    model_config = SettingsConfigDict(env_file=".env", extra="ignore", case_sensitive=False)


@lru_cache(maxsize=1)
def get_settings() -> Settings:
    """Return the process-wide settings instance.

    The cache has no Settings argument on purpose: Pydantic settings models are
    mutable and are not hashable by default.
    """
    return Settings()
