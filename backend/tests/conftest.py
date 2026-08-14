"""Shared test fixtures."""

from uuid import UUID

import pytest

from app.dependencies import TenantContext
from app.services.store import MemoryStore


@pytest.fixture
def store() -> MemoryStore:
    """Return an isolated in-memory store."""
    return MemoryStore()


@pytest.fixture
def tenant_a() -> TenantContext:
    """Tenant A context."""
    return TenantContext(UUID("00000000-0000-0000-0000-00000000000a"), UUID("00000000-0000-0000-0000-00000000000b"))


@pytest.fixture
def tenant_b() -> TenantContext:
    """Tenant B context."""
    return TenantContext(UUID("00000000-0000-0000-0000-00000000000c"), UUID("00000000-0000-0000-0000-00000000000d"))
