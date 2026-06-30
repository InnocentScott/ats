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
