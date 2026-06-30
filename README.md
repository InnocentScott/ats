# ATS — AI-assisted Applicant Tracking System

A modern, multi-tenant SaaS Applicant Tracking System for mid-sized companies.
It centralizes talent pools, auto-matches CVs to jobs with semantic search,
streamlines pipeline management, and gives candidates a branded careers page.

> Built to the architecture in [`PLAN.md`](./PLAN.md) and the guidelines in
> [`CLAUDE.md`](./CLAUDE.md).

## Architecture

```
ATS/
├── apps/
│   ├── api/        NestJS modular monolith (TypeScript) — REST API, auth, matching, queue
│   └── web/        Next.js (App Router) — admin dashboard + public careers page
├── docker-compose.yml   PostgreSQL (pgvector) + Redis
├── PLAN.md / CLAUDE.md
```

| Concern            | Choice                                                                 |
| ------------------ | ---------------------------------------------------------------------- |
| Frontend           | Next.js (App Router), React, Tailwind CSS, TanStack Query, react-hook-form + zod |
| Backend            | Node.js + NestJS modular monolith, TypeScript (strict)                 |
| Database           | PostgreSQL + **pgvector** (semantic search), Prisma ORM                |
| Multi-tenancy      | Shared DB / shared schema, `tenant_id` on every row + **RLS** policies |
| Background jobs    | **BullMQ** (Redis) — resume parsing, embedding, fit-score recompute    |
| Resume parsing     | Pluggable: `mock` (default) or **Affinda**                             |
| Embeddings         | Pluggable: `mock` (deterministic, default) or **OpenAI**               |
| Auth               | Tenant-aware JWT (access + refresh), RBAC (OWNER / RECRUITER / HIRING_MANAGER) |

### Multi-tenancy & isolation
Every tenant-owned table carries a `tenant_id`. Two layers enforce isolation
(see [`apps/api/prisma/rls.sql`](./apps/api/prisma/rls.sql)):

1. **Primary, always-on:** every service query includes `tenantId` in its `WHERE`
   clause. `tenantId` is taken from the JWT, never from client input.
2. **Safety net:** PostgreSQL Row-Level Security policies keyed on the
   `app.current_tenant_id` session GUC (set transaction-locally by
   `PrismaService.withTenant`). Enforced as a hard boundary when the app connects
   via a dedicated non-owner role.

### AI matching pipeline
1. A resume is attached (dashboard) or submitted (careers page).
2. BullMQ `parse-resume` job → extract contact details + skills (Affinda/mock).
3. `embed-candidate` job → vectorise the resume into a `vector(384)` column.
4. Fit scores = cosine similarity (`pgvector` `<=>`) between candidate and job
   embeddings, surfaced as a 0–100 score on each application and in ranked
   "best matches" lists for HR discovery.

## Prerequisites
- Node.js 18+
- Docker + Docker Compose (for PostgreSQL & Redis)

## Quick start

```bash
# 1. Start infrastructure (PostgreSQL + pgvector, Redis)
docker compose up -d

# 2. Backend
cd apps/api
cp .env.example .env
npm install
npm run db:deploy      # create tables (prisma migrate deploy)
npm run db:rls         # pgvector columns, ANN indexes, RLS policies
npm run prisma:generate
npm run db:seed        # demo tenant + jobs + candidates + matches
npm run dev            # http://localhost:4000/api  (health: /api/health)

# 3. Frontend (new terminal)
cd apps/web
cp .env.example .env
npm install
npm run dev            # http://localhost:3000
```

> First time only: if no migration exists yet, run `npm run db:migrate -- --name init`
> (instead of `db:deploy`) to generate the initial migration from `schema.prisma`.

### Demo login (after seeding)
| Email                | Password      | Role           |
| -------------------- | ------------- | -------------- |
| `owner@demo.test`    | `password123` | OWNER          |
| `recruiter@demo.test`| `password123` | RECRUITER      |
| `manager@demo.test`  | `password123` | HIRING_MANAGER |

Public careers page: <http://localhost:3000/careers/demo>

## API surface (base `/api`)
Auth: `POST /auth/register`, `/auth/login`, `/auth/refresh`, `GET /auth/me` ·
Jobs: `GET/POST /jobs`, `GET/PATCH/DELETE /jobs/:id`, `GET /jobs/:id/pipeline`,
`GET /jobs/:id/matches` · Candidates: `GET/POST /candidates`,
`GET/PATCH /candidates/:id`, `POST /candidates/:id/resume`,
`GET /candidates/:id/matches` · Applications: `POST /applications`,
`PATCH /applications/:id/stage` · Public careers: `GET /careers/:slug`,
`GET /careers/:slug/jobs/:jobId`, `POST /careers/:slug/jobs/:jobId/apply` ·
Misc: `GET /dashboard/stats`, `GET /health`.

## Tests
```bash
cd apps/api && npm test        # unit tests (embeddings, parser, auth)
```

## Production notes
- Set strong `JWT_*` secrets and `RESUME_PARSER=affinda` / `EMBEDDING_PROVIDER=openai`
  with the corresponding API keys.
- Point `DATABASE_URL` at the dedicated `ats_app` non-owner role (see `rls.sql`)
  to make RLS a hard, enforced boundary.
- Run the API behind TLS; the web app stores tokens in httpOnly, Secure cookies.
