"""Vault endpoints."""

from uuid import UUID

from fastapi import APIRouter, Depends, File, HTTPException, Request, UploadFile, status

from app.config import get_settings
from app.dependencies import TenantContext, get_store, get_tenant_context
from app.schemas.vault import DocumentOut
from app.services.vault_service import VaultService

router = APIRouter(prefix="/vault", tags=["vault"])


def to_document_out(document) -> DocumentOut:
    """Map an internal document entity to the public schema."""
    return DocumentOut(
        id=document.id,
        filename=document.filename,
        original_filename=document.original_filename,
        mime_type=document.mime_type,
        file_size_bytes=document.file_size_bytes,
        status=document.status,
        privacy_scan_result=document.privacy_scan_result,
        contains_pii=document.contains_pii,
        pii_types_found=document.pii_types_found,
        sensitivity_level=document.sensitivity_level,
        is_vectorized=document.is_vectorized,
        total_chunks=document.total_chunks,
        created_at=document.created_at,
    )


@router.post("/documents", response_model=DocumentOut, status_code=status.HTTP_201_CREATED)
async def upload_document(
    request: Request,
    file: UploadFile = File(...),
    context: TenantContext = Depends(get_tenant_context),
    store=Depends(get_store),
) -> DocumentOut:
    """Upload and vectorize one private document."""
    max_size = get_settings().max_upload_size_mb * 1024 * 1024
    content_length = request.headers.get("content-length")
    if content_length and int(content_length) > max_size + 1024 * 1024:
        raise HTTPException(status_code=413, detail="Fichier trop volumineux")
    content = await file.read()
    try:
        document = await VaultService(store, get_settings()).upload(context, file.filename or "document.txt", file.content_type or "application/octet-stream", content)
    except (ValueError, UnicodeError) as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    return to_document_out(document)


@router.get("/documents", response_model=list[DocumentOut])
async def list_documents(
    context: TenantContext = Depends(get_tenant_context),
    store=Depends(get_store),
) -> list[DocumentOut]:
    """List tenant documents."""
    return [to_document_out(document) for document in store.list_documents(context.organization_id)]


@router.get("/documents/{document_id}", response_model=DocumentOut)
async def get_document(
    document_id: UUID,
    context: TenantContext = Depends(get_tenant_context),
    store=Depends(get_store),
) -> DocumentOut:
    """Get one tenant-visible document."""
    try:
        return to_document_out(store.get_document(context.organization_id, document_id))
    except KeyError as exc:
        raise HTTPException(status_code=404, detail="document not found") from exc
