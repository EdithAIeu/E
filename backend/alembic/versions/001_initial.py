"""Initial PostgreSQL schema with tenant isolation and pgvector search."""

from alembic import op

revision = "001_initial"
down_revision = None
branch_labels = None
depends_on = None


def upgrade() -> None:
    """Create the v0 schema, extensions, indexes and RLS policies."""
    op.execute('CREATE EXTENSION IF NOT EXISTS "uuid-ossp"')
    op.execute('CREATE EXTENSION IF NOT EXISTS "vector"')
    op.execute('CREATE EXTENSION IF NOT EXISTS "pg_trgm"')
    op.execute('CREATE EXTENSION IF NOT EXISTS "pgcrypto"')
    op.execute("""
    CREATE TABLE IF NOT EXISTS organizations (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(), name VARCHAR(255) NOT NULL,
        slug VARCHAR(100) UNIQUE NOT NULL, logo_url TEXT,
        plan VARCHAR(50) DEFAULT 'free' CHECK (plan IN ('free','pro','enterprise')),
        data_sovereignty_region VARCHAR(50) DEFAULT 'eu-west', max_agents INTEGER DEFAULT 3,
        max_documents INTEGER DEFAULT 100, max_storage_bytes BIGINT DEFAULT 1073741824,
        settings JSONB DEFAULT '{}', created_at TIMESTAMPTZ DEFAULT NOW(), updated_at TIMESTAMPTZ DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS users (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(), supabase_auth_id UUID UNIQUE NOT NULL,
        organization_id UUID REFERENCES organizations(id) ON DELETE SET NULL, email VARCHAR(255) UNIQUE NOT NULL,
        full_name VARCHAR(255), role VARCHAR(50) DEFAULT 'member', language VARCHAR(10) DEFAULT 'fr',
        timezone VARCHAR(50) DEFAULT 'Europe/Paris', is_active BOOLEAN DEFAULT TRUE,
        created_at TIMESTAMPTZ DEFAULT NOW(), updated_at TIMESTAMPTZ DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS agents (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(), organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
        created_by UUID REFERENCES users(id), name VARCHAR(255) NOT NULL, slug VARCHAR(100) NOT NULL,
        persona_type VARCHAR(100) NOT NULL, description TEXT, system_prompt TEXT NOT NULL,
        model_id VARCHAR(100) DEFAULT 'llama-4-scout', temperature FLOAT DEFAULT 0.3, max_tokens INTEGER DEFAULT 4096,
        tools_enabled JSONB DEFAULT '[]', workflow_config JSONB DEFAULT '{}', connected_documents UUID[] DEFAULT '{}',
        status VARCHAR(50) DEFAULT 'draft', total_interactions BIGINT DEFAULT 0, created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW(), UNIQUE(organization_id, slug)
    );
    CREATE TABLE IF NOT EXISTS documents (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(), organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
        uploaded_by UUID REFERENCES users(id), filename VARCHAR(500) NOT NULL, original_filename VARCHAR(500) NOT NULL,
        mime_type VARCHAR(100) NOT NULL, file_size_bytes BIGINT NOT NULL, storage_path TEXT NOT NULL,
        status VARCHAR(50) DEFAULT 'uploaded', privacy_scan_result JSONB DEFAULT NULL, contains_pii BOOLEAN DEFAULT FALSE,
        pii_types_found TEXT[] DEFAULT '{}', sensitivity_level VARCHAR(50) DEFAULT 'unknown', is_vectorized BOOLEAN DEFAULT FALSE,
        total_chunks INTEGER DEFAULT 0, vectorization_model VARCHAR(100), vectorized_at TIMESTAMPTZ,
        extracted_metadata JSONB DEFAULT '{}', page_count INTEGER, language VARCHAR(10), checksum VARCHAR(64),
        created_at TIMESTAMPTZ DEFAULT NOW(), updated_at TIMESTAMPTZ DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS vector_chunks (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(), document_id UUID NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
        organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE, content TEXT NOT NULL,
        embedding VECTOR(1536) NOT NULL, chunk_index INTEGER NOT NULL, metadata JSONB DEFAULT '{}',
        token_count INTEGER, created_at TIMESTAMPTZ DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS conversations (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(), agent_id UUID NOT NULL REFERENCES agents(id) ON DELETE CASCADE,
        user_id UUID REFERENCES users(id), organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
        channel VARCHAR(50) DEFAULT 'web', title VARCHAR(255), status VARCHAR(50) DEFAULT 'active',
        summary TEXT, satisfaction_rating INTEGER, time_saved_minutes FLOAT DEFAULT 0,
        created_at TIMESTAMPTZ DEFAULT NOW(), updated_at TIMESTAMPTZ DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS messages (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(), conversation_id UUID NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
        role VARCHAR(50) NOT NULL, content TEXT NOT NULL, metadata JSONB DEFAULT '{}', tokens_used INTEGER,
        model_used VARCHAR(100), latency_ms INTEGER, reasoning_trace JSONB DEFAULT NULL,
        tools_called JSONB DEFAULT '[]', sources_used JSONB DEFAULT '[]', created_at TIMESTAMPTZ DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS audit_logs (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(), organization_id UUID REFERENCES organizations(id), user_id UUID REFERENCES users(id),
        action VARCHAR(100) NOT NULL, resource_type VARCHAR(100), resource_id UUID, details JSONB DEFAULT '{}',
        ip_address INET, user_agent TEXT, created_at TIMESTAMPTZ DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS subscriptions (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(), organization_id UUID NOT NULL UNIQUE REFERENCES organizations(id) ON DELETE CASCADE,
        plan_code VARCHAR(100) NOT NULL DEFAULT 'starter', status VARCHAR(50) NOT NULL DEFAULT 'trialing',
        trial_started_at TIMESTAMPTZ NOT NULL, trial_ends_at TIMESTAMPTZ NOT NULL,
        current_period_ends_at TIMESTAMPTZ, provider_customer_id VARCHAR(255), provider_subscription_id VARCHAR(255),
        created_at TIMESTAMPTZ DEFAULT NOW(), updated_at TIMESTAMPTZ DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS credit_ledger (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(), organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
        event_type VARCHAR(50) NOT NULL, amount BIGINT NOT NULL, description VARCHAR(500) NOT NULL,
        reference_id VARCHAR(255), created_at TIMESTAMPTZ DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS processed_webhook_events (
        event_id VARCHAR(255) PRIMARY KEY, created_at TIMESTAMPTZ DEFAULT NOW()
    );
    """)
    op.execute("CREATE INDEX IF NOT EXISTS idx_vector_chunks_embedding ON vector_chunks USING hnsw (embedding vector_cosine_ops) WITH (m = 16, ef_construction = 200)")
    op.execute("CREATE INDEX IF NOT EXISTS idx_audit_logs_org_date ON audit_logs(organization_id, created_at DESC)")
    op.execute("CREATE INDEX IF NOT EXISTS idx_credit_ledger_org_date ON credit_ledger(organization_id, created_at DESC)")
    op.execute("""
    CREATE OR REPLACE FUNCTION current_app_organization_id() RETURNS UUID AS $$
    BEGIN
        RETURN NULLIF(current_setting('app.organization_id', true), '')::UUID;
    EXCEPTION WHEN invalid_text_representation THEN RETURN NULL;
    END; $$ LANGUAGE plpgsql STABLE;
    """)
    for table in ("agents", "documents", "vector_chunks", "conversations", "subscriptions", "credit_ledger"):
        op.execute(f"ALTER TABLE {table} ENABLE ROW LEVEL SECURITY")
        op.execute(f"DROP POLICY IF EXISTS org_isolation ON {table}")
        op.execute(f"CREATE POLICY org_isolation ON {table} FOR ALL USING (organization_id = current_app_organization_id()) WITH CHECK (organization_id = current_app_organization_id())")
    op.execute("ALTER TABLE messages ENABLE ROW LEVEL SECURITY")
    op.execute("DROP POLICY IF EXISTS org_isolation ON messages")
    op.execute("CREATE POLICY org_isolation ON messages FOR ALL USING (conversation_id IN (SELECT id FROM conversations WHERE organization_id = current_app_organization_id())) WITH CHECK (conversation_id IN (SELECT id FROM conversations WHERE organization_id = current_app_organization_id()))")
    op.execute("""
    CREATE OR REPLACE FUNCTION search_vectors(query_embedding VECTOR(1536), org_id UUID, match_threshold FLOAT DEFAULT 0.7, match_count INTEGER DEFAULT 10)
    RETURNS TABLE(chunk_id UUID, document_id UUID, content TEXT, similarity FLOAT, metadata JSONB) AS $$
    BEGIN RETURN QUERY SELECT vc.id, vc.document_id, vc.content, 1 - (vc.embedding <=> query_embedding), vc.metadata
    FROM vector_chunks vc WHERE vc.organization_id = org_id AND 1 - (vc.embedding <=> query_embedding) > match_threshold
    ORDER BY vc.embedding <=> query_embedding LIMIT match_count; END; $$ LANGUAGE plpgsql;
    """)


def downgrade() -> None:
    """Drop active v0 tables in dependency order."""
    op.execute("DROP FUNCTION IF EXISTS search_vectors")
    op.execute("DROP TABLE IF EXISTS processed_webhook_events, credit_ledger, subscriptions, messages, conversations, vector_chunks, documents, agents, audit_logs, users, organizations CASCADE")
