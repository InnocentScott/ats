# ATS API

NestJS modular monolith backing the ATS. TypeScript (strict), Prisma + PostgreSQL
(pgvector), BullMQ (Redis), tenant-aware JWT auth with RBAC.

## Module map
```
src/
  main.ts                 bootstrap: global ValidationPipe + exception filter, CORS, /api prefix
  app.module.ts           ConfigModule (zod-validated env) + feature modules + global guards
  config/                 typed config + env schema
  prisma/                 PrismaService (DB gateway + withTenant GUC helper)
  common/                 exception filter, pagination, decorators, RBAC guard, auth types
  integrations/           pluggable resume parser (mock|affinda) + embeddings (mock|openai)
  queue/                  BullMQ producer (QueueService) + worker (AtsWorker)
  auth/                   register/login/refresh/me, JWT strategy + guard
  jobs/                   job CRUD, pipeline stages, Kanban view
  candidates/             candidate CRUD, resume attach
  applications/           apply to a job, move pipeline stage
  matching/               pgvector semantic matching + fit-score recompute
  careers/                public careers page + apply (no auth)
  stats/                  dashboard counters
  health/                 GET /api/health
```

## Tenant isolation
Every service method takes `tenantId` (from the JWT) and filters on it — the
always-on primary guard. RLS policies (`prisma/rls.sql`) are the safety net; see
the file header and the root README for how to enforce them via a non-owner role.

## Scripts
| Script                   | Purpose                                            |
| ------------------------ | -------------------------------------------------- |
| `npm run dev`            | Start in watch mode                                |
| `npm run build` / `start:prod` | Compile to `dist/` and run                   |
| `npm run db:migrate`     | `prisma migrate dev` (create/apply migrations)     |
| `npm run db:deploy`      | `prisma migrate deploy` (CI/prod)                  |
| `npm run db:rls`         | Apply `rls.sql` (vector columns, indexes, RLS)     |
| `npm run db:seed`        | Seed demo tenant + matches                         |
| `npm test`               | Unit tests                                         |

## Environment
See [`.env.example`](./.env.example). Defaults run fully locally with no external
AI keys (`RESUME_PARSER=mock`, `EMBEDDING_PROVIDER=mock`).
