"""Explicit tenant isolation behavior test."""

from app.services.store import MemoryStore


def test_tenant_cannot_read_other_tenant_documents(store: MemoryStore, tenant_a, tenant_b) -> None:
    """A document owned by A is invisible to B."""
    document = store.create_document(
        tenant_a,
        filename="private.txt",
        original_filename="private.txt",
        mime_type="text/plain",
        file_size_bytes=10,
        storage_path="/tmp/private.txt",
    )
    assert store.list_documents(tenant_b.organization_id) == []
    try:
        store.get_document(tenant_b.organization_id, document.id)
    except KeyError:
        pass
    else:
        raise AssertionError("cross-tenant document access was not rejected")
