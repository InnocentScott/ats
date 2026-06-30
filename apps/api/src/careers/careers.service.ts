import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { QueueService } from '../queue/queue.service';
import { JobDto, mapJob } from '../jobs/job.serializer';
import { ApplyDto } from './dto/apply.dto';

export interface PublicTenant {
  name: string;
  slug: string;
}

@Injectable()
export class CareersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly queue: QueueService,
  ) {}

  /** Public careers landing: the tenant brand + its open roles. */
  async listOpenJobs(
    slug: string,
  ): Promise<{ tenant: PublicTenant; jobs: JobDto[] }> {
    const tenant = await this.resolveTenant(slug);
    const jobs = await this.prisma.job.findMany({
      where: { tenantId: tenant.id, status: 'OPEN' },
      include: { stages: true, _count: { select: { applications: true } } },
      orderBy: { createdAt: 'desc' },
    });
    return {
      tenant: { name: tenant.name, slug: tenant.slug },
      jobs: jobs.map(mapJob),
    };
  }

  async getOpenJob(slug: string, jobId: string): Promise<JobDto> {
    const tenant = await this.resolveTenant(slug);
    const job = await this.prisma.job.findFirst({
      where: { id: jobId, tenantId: tenant.id, status: 'OPEN' },
      include: { stages: true, _count: { select: { applications: true } } },
    });
    if (!job) {
      throw new NotFoundException('Job not found');
    }
    return mapJob(job);
  }

  /**
   * Public application: upserts the candidate by email (so re-applies don't
   * duplicate), records the application at the first stage, and enqueues
   * parse + embed. Idempotent on (job, candidate).
   */
  async apply(
    slug: string,
    jobId: string,
    dto: ApplyDto,
  ): Promise<{ ok: true }> {
    const tenant = await this.resolveTenant(slug);
    const job = await this.prisma.job.findFirst({
      where: { id: jobId, tenantId: tenant.id, status: 'OPEN' },
      include: { stages: { orderBy: { order: 'asc' }, take: 1 } },
    });
    if (!job || !job.stages[0]) {
      throw new NotFoundException('Job not found');
    }

    const email = dto.email.toLowerCase();
    const candidate = await this.prisma.candidate.upsert({
      where: { tenantId_email: { tenantId: tenant.id, email } },
      create: {
        tenantId: tenant.id,
        firstName: dto.firstName,
        lastName: dto.lastName,
        email,
        phone: dto.phone,
        resumeText: dto.resumeText,
        source: 'CAREERS_PAGE',
      },
      update: {
        // Refresh resume on re-apply; keep the rest of the curated profile.
        ...(dto.resumeText ? { resumeText: dto.resumeText, parsedAt: null } : {}),
        ...(dto.phone ? { phone: dto.phone } : {}),
      },
    });

    await this.prisma.application.upsert({
      where: {
        jobId_candidateId: { jobId, candidateId: candidate.id },
      },
      create: {
        tenantId: tenant.id,
        jobId,
        candidateId: candidate.id,
        stageId: job.stages[0].id,
      },
      update: {},
    });

    if (dto.resumeText) {
      await this.queue.enqueueParseResume({
        tenantId: tenant.id,
        candidateId: candidate.id,
      });
    } else {
      await this.queue.enqueueEmbedCandidate({
        tenantId: tenant.id,
        candidateId: candidate.id,
      });
    }

    return { ok: true };
  }

  private async resolveTenant(
    slug: string,
  ): Promise<{ id: string; name: string; slug: string }> {
    const tenant = await this.prisma.tenant.findUnique({ where: { slug } });
    if (!tenant) {
      throw new NotFoundException('Careers page not found');
    }
    return tenant;
  }
}
