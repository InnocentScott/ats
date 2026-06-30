# ATS — AI-assisted Applicant Tracking System

A modern, multi-tenant SaaS Applicant Tracking System for mid-sized companies.
It centralizes talent pools, auto-matches CVs to jobs with semantic search,
streamlines pipeline management, and gives candidates a branded careers page.

> Built to the architecture in [`PLAN.md`](./PLAN.md) and the guidelines in
> [`CLAUDE.md`](./CLAUDE.md). Read both before making architectural changes.

## Architecture

```
ATS/                         (monorepo — no root package.json; each app installs on its own)
├── apps/
│   ├── api/        NestJS modular monolith (TypeScript) — REST API, auth, matching, queue
│   └── web/        Next.js (App Router) — admin dashboard + public careers page
├── docker-compose.yml   PostgreSQL (pgvector) + Redis
├── PLAN.md          Product/architecture source of truth + roadmap
├── CLAUDE.md        Engineering guidelines (read by Claude Code)
└── README.md        This file
```

| Concern            | Choice                                                                 |
| ------------------ | ---------------------------------------------------------------------- |
| Frontend           | Next.js 14 (App Router), React 18, Tailwind CSS, TanStack Query, react-hook-form + zod |
| Backend            | Node.js + NestJS 10 modular monolith, TypeScript (strict)              |
| Database           | PostgreSQL 16 + **pgvector** (semantic search), Prisma ORM             |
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
   `PrismaService.withTenant`). Enforced as a hard boundary only when the app
   connects via a dedicated non-owner role (the table owner bypasses RLS).

### AI matching pipeline
1. A resume is attached (dashboard) or submitted (careers page).
2. BullMQ `parse-resume` job → extract contact details + skills (Affinda/mock).
3. `embed-candidate` job → vectorise the resume into a `vector(384)` column.
4. Fit scores = cosine similarity (`pgvector` `<=>`) between candidate and job
   embeddings, surfaced as a 0–100 score on each application and in ranked
   "best matches" lists for HR discovery.

> The `vector(384)` columns are **not** in the Prisma schema (Prisma treats them
> as `Unsupported`). They are created by `prisma/rls.sql` (run via `npm run db:rls`)
> and read/written with raw SQL in `MatchingService`. If you reset the DB, you must
> re-run `db:rls` or matching will fail.

---

## Prerequisites (all platforms)

| Tool            | Version    | Notes                                              |
| --------------- | ---------- | -------------------------------------------------- |
| Node.js         | 18+ (LTS)  | 20 LTS recommended. `npm` ships with it.           |
| Docker Desktop  | latest     | Provides PostgreSQL + Redis via `docker compose`.  |
| Git             | latest     | To clone the repo.                                 |

No global Prisma/Nest CLI is needed — both run through the local `devDependencies`
(`npx` / npm scripts).

---

## 1. Clone the repository

```bash
# HTTPS (simplest — works everywhere)
git clone https://github.com/InnocentScott/ats.git
cd ats

# …or SSH, if you have a key registered with GitHub
git clone git@github.com:InnocentScott/ats.git
cd ats
```

> The default branch is `main`.

---

## 2. Platform-specific setup

The only real difference between platforms is **how you install the prerequisites**
and **how you copy the `.env` files**. The npm scripts are identical.

### 🪟 Windows (PowerShell)

**Install prerequisites**
```powershell
# Using winget (Windows 10/11). Run in an elevated PowerShell if prompted.
winget install OpenJS.NodeJS.LTS
winget install Docker.DockerDesktop
winget install Git.Git
```
Then **launch Docker Desktop once** and wait until it reports "Engine running"
(Docker Compose will not work until the engine is up).

> Tip: install [nvm-windows](https://github.com/coreybutler/nvm-windows) if you
> need to switch Node versions: `nvm install 20 && nvm use 20`.

**Start infrastructure**
```powershell
docker compose up -d
```

**Backend (apps/api)**
```powershell
cd apps\api
Copy-Item .env.example .env
npm install
npm run db:deploy        # apply migrations (create tables)
npm run db:rls           # pgvector columns, ANN indexes, RLS policies
npm run prisma:generate
npm run db:seed          # demo tenant + jobs + candidates + matches
npm run dev              # http://localhost:4000/api  (health: /api/health)
```

**Frontend (apps/web)** — open a **new** PowerShell tab/window:
```powershell
cd apps\web
Copy-Item .env.example .env
npm install
npm run dev              # http://localhost:3000
```

### 🍎 macOS (zsh / bash)

**Install prerequisites** (via [Homebrew](https://brew.sh))
```bash
brew install node@20
brew install --cask docker      # Docker Desktop for Mac
brew install git
```
Then **launch Docker Desktop once** (`open -a Docker`) and wait until the engine
is running.

> Apple Silicon (M1/M2/M3): the `pgvector/pgvector:pg16` and `redis:7-alpine`
> images are multi-arch, so they run natively — no extra flags needed.
> Tip: use `nvm` (`brew install nvm`) if you juggle Node versions.

**Start infrastructure**
```bash
docker compose up -d
```

**Backend (apps/api)**
```bash
cd apps/api
cp .env.example .env
npm install
npm run db:deploy        # apply migrations (create tables)
npm run db:rls           # pgvector columns, ANN indexes, RLS policies
npm run prisma:generate
npm run db:seed          # demo tenant + jobs + candidates + matches
npm run dev              # http://localhost:4000/api  (health: /api/health)
```

**Frontend (apps/web)** — open a **new** terminal tab:
```bash
cd apps/web
cp .env.example .env
npm install
npm run dev              # http://localhost:3000
```

> **Convenience:** `npm run db:setup` runs `db:deploy` + `prisma:generate` + `db:rls`
> in one go (it does **not** seed). Follow it with `npm run db:seed`.

---

## 3. Ports & service URLs

| Service              | URL / Port                         | Source of truth        |
| -------------------- | ---------------------------------- | ---------------------- |
| Web app              | http://localhost:3000              | `apps/web` `next dev -p 3000` |
| API                  | http://localhost:4000/api          | `API_PORT` in `apps/api/.env` |
| API health check     | http://localhost:4000/api/health   | —                      |
| PostgreSQL (host)    | `localhost:5434` → container 5432  | `docker-compose.yml`   |
| Redis (host)         | `localhost:6381` → container 6379  | `docker-compose.yml`   |

> **Why 5434 / 6381 instead of 5432 / 6379?** The default Postgres/Redis ports were
> already occupied on the original dev machine, so the compose file remaps to
> `5434`/`6381` and `apps/api/.env.example` already points at them
> (`DATABASE_URL=…@localhost:5434/ats`, `REDIS_PORT=6381`). If those ports are free
> (or conflict) on your machine, edit **both** `docker-compose.yml` and
> `apps/api/.env` together and keep them in sync.

---

## 4. Demo login (after seeding)

| Email                 | Password      | Role           |
| --------------------- | ------------- | -------------- |
| `owner@demo.test`     | `password123` | OWNER          |
| `recruiter@demo.test` | `password123` | RECRUITER      |
| `manager@demo.test`   | `password123` | HIRING_MANAGER |

Public careers page: <http://localhost:3000/careers/demo>

---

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

## Common tasks & troubleshooting

| Symptom / task                                   | Fix                                                                 |
| ------------------------------------------------ | ------------------------------------------------------------------- |
| `docker compose up` fails / "engine not running" | Start Docker Desktop and wait for "Engine running".                 |
| API can't connect to DB                          | Confirm `DATABASE_URL` port matches the compose host port (5434).   |
| Matching returns no scores / vector errors       | Re-run `npm run db:rls` — the `vector(384)` columns live there.     |
| Want a clean database                            | `docker compose down -v` then redo step 2 from `db:deploy`.         |
| First-time schema change                         | `npm run db:migrate -- --name <change>` (creates a new migration).  |
| Port 5434/6381 already in use                    | Remap in `docker-compose.yml` **and** `apps/api/.env` together.     |

## Production notes
- Set strong `JWT_*` secrets and `RESUME_PARSER=affinda` / `EMBEDDING_PROVIDER=openai`
  with the corresponding API keys.
- Point `DATABASE_URL` at a dedicated `ats_app` **non-owner** role (see `rls.sql`)
  to make RLS a hard, enforced boundary — the table owner bypasses RLS.
- Run the API behind TLS; the web app stores tokens in httpOnly, Secure cookies.
