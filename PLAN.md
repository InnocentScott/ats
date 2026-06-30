# ATS System - Implementation Plan

## Goal Description
Build a modern, scalable Applicant Tracking System (ATS) tailored for mid-sized companies (50 to 500 employees). The system aims to transition HR teams from reactive, manual hiring to a proactive, AI-assisted recruitment engine. It centralizes talent pools, automates CV-to-job matching, streamlines pipeline management, and provides a seamless experience for both candidates and hiring managers.

## System Architecture

The platform will be designed as a **Multi-Tenant SaaS** product using a modern, scalable web stack.

### Tech Stack
- **Frontend:** Next.js (React) with Tailwind CSS for a highly responsive, mobile-first web experience.
- **Backend:** Node.js (Modular Monolith) with TypeScript.
- **Database:** PostgreSQL.

### Scalability & Multi-Tenancy Strategy
- **Data Isolation:** **Shared Database, Shared Schema** model using **PostgreSQL Row-Level Security (RLS)**. This is the most cost-effective and scalable approach for multi-tenant SaaS.
- **AI Resume Parsing:** Integrate **Affinda** (or Eden AI) as the 3rd-party Resume Parsing API.
- **AI Semantic Matching & Search:** Leverage PostgreSQL's native `pgvector` to store and query AI embeddings.
- **Background Jobs:** Handle heavy tasks asynchronously using BullMQ.

## Core Feature List

### 1. Job Description (JD) & Pipeline Management
- **Customizable Workflows:** Configure different hiring stages per job type.
- **Branded Careers Page:** Public-facing portal for JDs and applications.
- **Pipeline Visualization:** Kanban-style board for HR.

### 2. Proactive Talent Pool & CRM
- **Centralized Candidate Database:** Single hub storing all applicants.
- **Passive Candidate Nurturing:** Segment candidates and track communication history.

### 3. Advanced CV Auto-Matching
- **Data Extraction:** Affinda API.
- **Semantic Matching:** Vectorize CV and compare against active JDs via `pgvector` (Fit Score).
- **HR Discovery:** Ranked list of best passive candidates for new JDs.

### 4. Interview Scheduling & Collaboration
- **Calendar Integration:** Google/Outlook sync.
- **Hiring Manager Portal:** Simplified, mobile-optimized web view.

### 5. Compliance & Security
- **Data Retention Policies:** Automated GDPR rules.
- **RBAC:** Strict permissions for sensitive data.

## Execution Steps
1. Project Initialization: Scaffold Next.js and Node.js applications with TypeScript and Tailwind CSS.
2. Database Setup: Configure PostgreSQL and RLS policies.
3. Authentication: Set up tenant-aware user authentication.
4. Core Data Models: Design schema for Tenants, Users, Jobs, and Candidates.

---

## Current Status (as of 2026-06-30)

This is the single source of truth for "what exists" vs "what is still planned".
Update it as the project evolves. See `README.md` for how to run everything.

### ✅ Implemented & verified end-to-end
- **Monorepo scaffold** — `apps/api` (NestJS 10, TS strict) + `apps/web` (Next.js 14
  App Router, TS strict, Tailwind). No root workspace tooling; each app installs on its own.
- **Infrastructure** — `docker-compose.yml` runs PostgreSQL 16 (pgvector) on host port
  `5434` and Redis 7 on host port `6381` (remapped to avoid local conflicts).
- **Auth & RBAC** — tenant-aware JWT (access + refresh), roles OWNER / RECRUITER /
  HIRING_MANAGER enforced at the service layer (verified: cross-tenant access blocked,
  RBAC returns 403).
- **Multi-tenancy** — every service query filters by `tenantId` from the JWT (primary
  guard). RLS policies in `prisma/rls.sql` are the safety net (enforced only when
  connecting via a non-owner role; the owner bypasses RLS). `PrismaService.withTenant()`
  sets the transaction-local GUC for raw pgvector queries.
- **Domains/modules (api):** `auth`, `jobs`, `candidates`, `applications`, `matching`,
  `careers` (public), `stats`, `queue`, `integrations`.
- **AI matching pipeline** — BullMQ jobs `parse-resume` → `embed-candidate` → fit-score
  recompute. Fit scores via pgvector cosine similarity on `vector(384)` columns (created
  by `rls.sql`, not Prisma — Prisma treats them as `Unsupported`). Verified working.
- **Pluggable AI providers** — `RESUME_PARSER=mock|affinda`, `EMBEDDING_PROVIDER=mock|openai`.
  Mocks are deterministic and need no API keys (the default). Embedding dimension = 384.
- **Web app** — admin dashboard (jobs, candidates, applications, stats), Kanban pipeline
  board (`@hello-pangea/dnd`), public branded careers page + apply flow. Tokens stored in
  httpOnly cookies; client calls proxy through `app/api/proxy/[...path]`.
- **Quality gates green** — API `tsc` / `nest build` / `jest` all pass; web `tsc --noEmit`
  and `next build` pass.

### 🚧 Planned / not yet implemented
- Interview scheduling + Google/Outlook calendar integration.
- Customizable hiring stages/workflows per job type (stages currently fixed).
- Passive-candidate nurturing / CRM segmentation + communication history.
- Automated GDPR data-retention policies.
- Production hardening: real `JWT_*` secrets, `ats_app` non-owner DB role to make RLS a
  hard boundary, Affinda + OpenAI providers wired with real keys, TLS.

### Suggested next steps for a fresh session
1. Pick an item from "Planned" above (interview scheduling is the largest gap).
2. Re-read `CLAUDE.md` for the multi-tenancy + modular-monolith rules before coding.
3. Keep every new query tenant-aware and add the matching RLS policy in `prisma/rls.sql`.
