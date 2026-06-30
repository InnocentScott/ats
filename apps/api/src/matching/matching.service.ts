import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { toVectorLiteral } from '../integrations/embeddings/embedding-provider.interface';

export interface CandidateMatch {
  candidate: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    headline: string | null;
    skills: string[];
  };
  score: number; // 0..100 cosine similarity
}

export interface JobMatch {
  job: {
    id: string;
    title: string;
    department: string | null;
    location: string | null;
    status: string;
  };
  score: number;
}

/**
 * Semantic matching over pgvector embeddings. All queries are tenant-scoped both
 * by an explicit `tenant_id` predicate (primary guard) and the RLS GUC set by
 * `withTenant` (safety net). Distance operator `<=>` is cosine distance; cosine
 * similarity = 1 - distance, surfaced as a 0..100 fit score.
 */
@Injectable()
export class MatchingService {
  constructor(private readonly prisma: PrismaService) {}

  // --- Embedding writes (called by the queue worker) ------------------------

  async writeCandidateEmbedding(
    tenantId: string,
    candidateId: string,
    vector: number[],
  ): Promise<void> {
    const literal = toVectorLiteral(vector);
    await this.prisma.withTenant(tenantId, async (tx) => {
      await tx.$executeRaw`
        UPDATE candidates
        SET embedding = ${literal}::vector
        WHERE id = ${candidateId}::uuid AND tenant_id = ${tenantId}::uuid`;
    });
  }

  async writeJobEmbedding(
    tenantId: string,
    jobId: string,
    vector: number[],
  ): Promise<void> {
    const literal = toVectorLiteral(vector);
    await this.prisma.withTenant(tenantId, async (tx) => {
      await tx.$executeRaw`
        UPDATE jobs
        SET embedding = ${literal}::vector
        WHERE id = ${jobId}::uuid AND tenant_id = ${tenantId}::uuid`;
    });
  }

  // --- Fit-score recomputation ---------------------------------------------

  /** Recomputes fit scores for every application of a candidate. */
  async rescoreCandidate(tenantId: string, candidateId: string): Promise<void> {
    await this.prisma.withTenant(tenantId, async (tx) => {
      await tx.$executeRaw`
        UPDATE applications a
        SET fit_score = ROUND((1 - (c.embedding <=> j.embedding))::numeric * 100, 2)
        FROM candidates c, jobs j
        WHERE a.candidate_id = c.id AND a.job_id = j.id
          AND a.candidate_id = ${candidateId}::uuid
          AND a.tenant_id = ${tenantId}::uuid
          AND c.embedding IS NOT NULL AND j.embedding IS NOT NULL`;
    });
  }

  /** Recomputes fit scores for every application to a job. */
  async rescoreJob(tenantId: string, jobId: string): Promise<void> {
    await this.prisma.withTenant(tenantId, async (tx) => {
      await tx.$executeRaw`
        UPDATE applications a
        SET fit_score = ROUND((1 - (c.embedding <=> j.embedding))::numeric * 100, 2)
        FROM candidates c, jobs j
        WHERE a.candidate_id = c.id AND a.job_id = j.id
          AND a.job_id = ${jobId}::uuid
          AND a.tenant_id = ${tenantId}::uuid
          AND c.embedding IS NOT NULL AND j.embedding IS NOT NULL`;
    });
  }

  // --- Discovery queries ----------------------------------------------------

  /** Ranked passive candidates for a job (HR discovery). */
  async candidatesForJob(
    tenantId: string,
    jobId: string,
    limit = 10,
  ): Promise<CandidateMatch[]> {
    const rows = await this.prisma.withTenant(tenantId, (tx) =>
      tx.$queryRaw<
        {
          id: string;
          firstName: string;
          lastName: string;
          email: string;
          headline: string | null;
          skills: string[];
          score: number;
        }[]
      >`
        SELECT c.id, c.first_name AS "firstName", c.last_name AS "lastName",
               c.email, c.headline, c.skills,
               ROUND((1 - (c.embedding <=> j.embedding))::numeric * 100, 2)::float8 AS score
        FROM candidates c
        CROSS JOIN jobs j
        WHERE j.id = ${jobId}::uuid
          AND j.tenant_id = ${tenantId}::uuid
          AND c.tenant_id = ${tenantId}::uuid
          AND c.embedding IS NOT NULL
          AND j.embedding IS NOT NULL
        ORDER BY c.embedding <=> j.embedding ASC
        LIMIT ${limit}`,
    );

    return rows.map((r) => ({
      candidate: {
        id: r.id,
        firstName: r.firstName,
        lastName: r.lastName,
        email: r.email,
        headline: r.headline,
        skills: r.skills,
      },
      score: r.score,
    }));
  }

  /** Ranked open jobs for a candidate. */
  async jobsForCandidate(
    tenantId: string,
    candidateId: string,
    limit = 10,
  ): Promise<JobMatch[]> {
    const rows = await this.prisma.withTenant(tenantId, (tx) =>
      tx.$queryRaw<
        {
          id: string;
          title: string;
          department: string | null;
          location: string | null;
          status: string;
          score: number;
        }[]
      >`
        SELECT j.id, j.title, j.department, j.location, j.status::text AS status,
               ROUND((1 - (j.embedding <=> c.embedding))::numeric * 100, 2)::float8 AS score
        FROM jobs j
        CROSS JOIN candidates c
        WHERE c.id = ${candidateId}::uuid
          AND c.tenant_id = ${tenantId}::uuid
          AND j.tenant_id = ${tenantId}::uuid
          AND j.status = 'OPEN'
          AND j.embedding IS NOT NULL
          AND c.embedding IS NOT NULL
        ORDER BY j.embedding <=> c.embedding ASC
        LIMIT ${limit}`,
    );

    return rows.map((r) => ({
      job: {
        id: r.id,
        title: r.title,
        department: r.department,
        location: r.location,
        status: r.status,
      },
      score: r.score,
    }));
  }
}
