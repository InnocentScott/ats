-- ============================================================================
-- ATS — pgvector columns, vector indexes, and Row-Level Security policies
-- ============================================================================
-- This runs AFTER `prisma migrate deploy` (which creates the relational tables).
-- It adds things Prisma's schema language cannot express:
--   1. pgvector `vector(384)` embedding columns + ANN indexes
--   2. RLS policies for tenant isolation (defense-in-depth)
--
-- Tenant isolation strategy (see CLAUDE.md):
--   * PRIMARY guard  — every service query includes `tenantId` in its WHERE clause
--                      (explicit, always-on, unit-testable).
--   * SAFETY NET     — the RLS policies below. They key off the session GUC
--                      `app.current_tenant_id`, which PrismaService.withTenant()
--                      sets (transaction-local) before raw pgvector queries.
--
-- NOTE on enforcement: a table's OWNER bypasses RLS (we intentionally do NOT
-- `FORCE ROW LEVEL SECURITY`, because that would require wrapping every Prisma
-- query in an interactive transaction to set the GUC — invasive and pooling-unsafe).
-- The app-layer `tenantId` filter is therefore the always-on enforcement. To make
-- these policies a live, enforced safety net in production, point DATABASE_URL at
-- the dedicated NON-owner role created at the bottom of this file (non-owners ARE
-- subject to RLS). A missing/empty GUC makes the policy false -> zero rows, which
-- is the safe failure mode.
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS vector;

-- --- Embedding columns (managed via raw SQL; see schema.prisma comments) -----
ALTER TABLE jobs       ADD COLUMN IF NOT EXISTS embedding vector(384);
ALTER TABLE candidates ADD COLUMN IF NOT EXISTS embedding vector(384);

-- --- Approximate-nearest-neighbour indexes (cosine distance) -----------------
CREATE INDEX IF NOT EXISTS jobs_embedding_idx
  ON jobs USING hnsw (embedding vector_cosine_ops);
CREATE INDEX IF NOT EXISTS candidates_embedding_idx
  ON candidates USING hnsw (embedding vector_cosine_ops);

-- --- Row-Level Security -------------------------------------------------------
DO $$
DECLARE
  t text;
  tenant_tables text[] := ARRAY[
    'tenants', 'users', 'jobs', 'pipeline_stages', 'candidates', 'applications'
  ];
BEGIN
  FOREACH t IN ARRAY tenant_tables LOOP
    EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY;', t);
    EXECUTE format('DROP POLICY IF EXISTS tenant_isolation ON %I;', t);
  END LOOP;
END $$;

-- The `tenants` table keys on `id`; all others key on `tenant_id`.
CREATE POLICY tenant_isolation ON tenants
  USING (id = current_setting('app.current_tenant_id', true)::uuid)
  WITH CHECK (id = current_setting('app.current_tenant_id', true)::uuid);

CREATE POLICY tenant_isolation ON users
  USING (tenant_id = current_setting('app.current_tenant_id', true)::uuid)
  WITH CHECK (tenant_id = current_setting('app.current_tenant_id', true)::uuid);

CREATE POLICY tenant_isolation ON jobs
  USING (tenant_id = current_setting('app.current_tenant_id', true)::uuid)
  WITH CHECK (tenant_id = current_setting('app.current_tenant_id', true)::uuid);

CREATE POLICY tenant_isolation ON pipeline_stages
  USING (tenant_id = current_setting('app.current_tenant_id', true)::uuid)
  WITH CHECK (tenant_id = current_setting('app.current_tenant_id', true)::uuid);

CREATE POLICY tenant_isolation ON candidates
  USING (tenant_id = current_setting('app.current_tenant_id', true)::uuid)
  WITH CHECK (tenant_id = current_setting('app.current_tenant_id', true)::uuid);

CREATE POLICY tenant_isolation ON applications
  USING (tenant_id = current_setting('app.current_tenant_id', true)::uuid)
  WITH CHECK (tenant_id = current_setting('app.current_tenant_id', true)::uuid);

-- --- (Optional) dedicated non-owner application role --------------------------
-- Uncomment and run once to make RLS a hard, enforced boundary. Then set
-- DATABASE_URL to use ats_app instead of the owner role.
--
-- DO $$ BEGIN
--   IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'ats_app') THEN
--     CREATE ROLE ats_app LOGIN PASSWORD 'ats_app_password';
--   END IF;
-- END $$;
-- GRANT USAGE ON SCHEMA public TO ats_app;
-- GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO ats_app;
-- ALTER DEFAULT PRIVILEGES IN SCHEMA public
--   GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO ats_app;
