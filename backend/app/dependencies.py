"""FastAPI dependencies for tenant-aware requests."""

from dataclasses import dataclass
from uuid import UUID

from fastapi import Depends, Header, HTTPException, Request, status
from jose import ExpiredSignatureError, JWTError, jwt

from app.config import get_settings


DEFAULT_ORG_ID = UUID("00000000-0000-0000-0000-000000000001")
DEFAULT_USER_ID = UUID("00000000-0000-0000-0000-000000000002")


@dataclass(frozen=True)
class TenantContext:
    """Authenticated request context used by every business operation."""

    organization_id: UUID
    user_id: UUID
    email: str | None = None
    role: str = "member"


async def get_tenant_context(
    x_organization_id: str | None = Header(default=None),
    x_user_id: str | None = Header(default=None),
    authorization: str | None = Header(default=None),
) -> TenantContext:
    """Resolve a verified Supabase identity, with an explicit local-only bypass."""
    settings = get_settings()
    if settings.allow_dev_auth and settings.environment in {"local", "development"}:
        try:
            return TenantContext(
                organization_id=UUID(x_organization_id) if x_organization_id else DEFAULT_ORG_ID,
                user_id=UUID(x_user_id) if x_user_id else DEFAULT_USER_ID,
                email=None,
                role=settings.dev_auth_role if settings.dev_auth_role in {"admin", "member"} else "member",
            )
        except ValueError as exc:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Identifiant de workspace invalide") from exc

    if not authorization or not authorization.lower().startswith("bearer "):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Authentification requise", headers={"WWW-Authenticate": "Bearer"})
    if not settings.supabase_jwt_secret:
        raise HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail="Authentification Supabase non configurée")
    token = authorization.split(" ", 1)[1].strip()
    try:
        claims = jwt.decode(token, settings.supabase_jwt_secret, algorithms=["HS256"], audience="authenticated")
    except ExpiredSignatureError as exc:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Session expirée", headers={"WWW-Authenticate": "Bearer"}) from exc
    except JWTError as exc:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Jeton invalide", headers={"WWW-Authenticate": "Bearer"}) from exc

    try:
        user_id = UUID(str(claims["sub"]))
        metadata = claims.get("app_metadata") or {}
        organization_id = UUID(str(metadata.get("organization_id", user_id)))
    except (KeyError, TypeError, ValueError) as exc:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Claims workspace invalides") from exc
    email = str(claims.get("email")) if claims.get("email") else None
    configured_admins = {item.strip().lower() for item in settings.admin_emails.split(",") if item.strip()}
    role = "admin" if email and email.lower() in configured_admins else str(metadata.get("role", "member"))
    if role not in {"admin", "member"}:
        role = "member"
    return TenantContext(organization_id=organization_id, user_id=user_id, email=email, role=role)


async def get_admin_context(context: TenantContext = Depends(get_tenant_context)) -> TenantContext:
    """Require the server-controlled EdithAI administrator role."""
    if context.role != "admin":
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Droits administrateur requis")
    return context


def get_store(request: Request):
    """Return the tenant-aware store installed by the application lifespan."""
    return request.app.state.store
