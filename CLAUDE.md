# Claude Code Guidelines for ATS Project

## Core Technologies
- **Frontend:** Next.js, React, Tailwind CSS, TypeScript
- **Backend:** Node.js, Express/NestJS (TBD), TypeScript
- **Database:** PostgreSQL (with `pgvector` for semantic search)
- **Tools:** Prisma or Drizzle ORM, BullMQ (Redis)

## Coding Standards & Best Practices

1. **TypeScript First**
   - All code must be strictly typed. Avoid `any`.
   - Use interfaces for data models and DTOs.
   
2. **Multi-Tenancy Awareness (CRITICAL)**
   - EVERY database query must be tenant-aware.
   - Rely on PostgreSQL Row-Level Security (RLS) but always pass the `tenant_id` context in the application layer as a safety net.
   - Never write a query that could accidentally expose data from Tenant A to Tenant B.

3. **Modular Architecture**
   - Build the backend as a Modular Monolith.
   - Keep domains (e.g., `Job`, `Candidate`, `Tenant`, `Matching`) strictly separated. Business logic should not leak across domain boundaries without going through defined interfaces.

4. **Error Handling & Security**
   - Use centralized error handling. Never expose raw database errors or stack traces to the client.
   - Ensure Role-Based Access Control (RBAC) checks are performed at the service level, not just the controller/route layer.
   - Never commit secrets or `.env` files.

## Workflow Instructions
- When making architectural or feature decisions, always refer to `PLAN.md` for the single source of truth.
- Before adding new dependencies, check if the standard library or an existing package suffices to keep the bundle size and dependency tree clean.
- Prefer clean, readable code over clever but obscure one-liners. 
- Add detailed comments to complex business logic, especially regarding AI matching algorithms or RLS policies.

## Commands

This is a monorepo with **no root `package.json`** — run commands inside each app.
Full setup (including OS-specific prerequisites) is in [`README.md`](./README.md).

**Infrastructure (repo root):**
- `docker compose up -d` — start PostgreSQL (pgvector, host port 5434) + Redis (host port 6381)
- `docker compose down -v` — stop and wipe the database/volumes

**Backend — `apps/api`:**
- `npm install`
- `npm run db:deploy` — apply Prisma migrations (create tables)
- `npm run db:rls` — create pgvector `vector(384)` columns, ANN indexes, RLS policies (REQUIRED for matching)
- `npm run prisma:generate` — regenerate the Prisma client
- `npm run db:setup` — `db:deploy` + `prisma:generate` + `db:rls` in one step (does not seed)
- `npm run db:seed` — seed demo tenant, jobs, candidates, matches
- `npm run db:migrate -- --name <change>` — create a new migration after editing `schema.prisma`
- `npm run dev` — start the API at http://localhost:4000/api (health: `/api/health`)
- `npm test` — Jest unit tests
- `npm run build` — `nest build`

**Frontend — `apps/web`:**
- `npm install`
- `npm run dev` — start the web app at http://localhost:3000
- `npm run build` — `next build`
- `npm run lint`

> After any DB reset you MUST re-run `db:rls`, or pgvector matching will fail
> (the vector columns live in `rls.sql`, not in the Prisma schema).
