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
*Note: These will be populated as the project scaffolding is built out.*
- `npm run dev` (TBD)
- `npm test` (TBD)
