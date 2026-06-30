import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { Paginated, paginate } from '../common/dto/pagination.dto';
import { PrismaService } from '../prisma/prisma.service';
import { QueueService } from '../queue/queue.service';
import { mapApplication, ApplicationDto } from '../applications/application.serializer';
import { CreateJobDto } from './dto/create-job.dto';
import { ListJobsQueryDto } from './dto/list-jobs.query.dto';
import { UpdateJobDto } from './dto/update-job.dto';
import { JobDto, mapJob } from './job.serializer';

/** Default hiring pipeline applied to every new job (customisable per job). */
const DEFAULT_STAGES = [
  'Applied',
  'Screening',
  'Interview',
  'Offer',
  'Hired',
] as const;

export interface PipelineView {
  job: JobDto;
  stages: (JobDto['stages'][number] & { applications: ApplicationDto[] })[];
}

@Injectable()
export class JobsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly queue: QueueService,
  ) {}

  async create(tenantId: string, dto: CreateJobDto): Promise<JobDto> {
    const job = await this.prisma.job.create({
      data: {
        tenantId,
        title: dto.title,
        description: dto.description ?? '',
        department: dto.department,
        location: dto.location,
        employmentType: dto.employmentType ?? 'FULL_TIME',
        status: dto.status ?? 'DRAFT',
        stages: {
          create: DEFAULT_STAGES.map((name, order) => ({
            tenantId,
            name,
            order,
          })),
        },
      },
      include: { stages: true, _count: { select: { applications: true } } },
    });

    await this.queue.enqueueEmbedJob({ tenantId, jobId: job.id });
    return mapJob(job);
  }

  async findAll(
    tenantId: string,
    query: ListJobsQueryDto,
  ): Promise<Paginated<JobDto>> {
    const where: Prisma.JobWhereInput = {
      tenantId,
      ...(query.status ? { status: query.status } : {}),
    };

    const [rows, total] = await this.prisma.$transaction([
      this.prisma.job.findMany({
        where,
        include: { stages: true, _count: { select: { applications: true } } },
        orderBy: { createdAt: 'desc' },
        skip: query.skip,
        take: query.limit,
      }),
      this.prisma.job.count({ where }),
    ]);

    return paginate(rows.map(mapJob), total, query);
  }

  async findOne(tenantId: string, id: string): Promise<JobDto> {
    const job = await this.prisma.job.findFirst({
      where: { id, tenantId },
      include: { stages: true, _count: { select: { applications: true } } },
    });
    if (!job) {
      throw new NotFoundException('Job not found');
    }
    return mapJob(job);
  }

  async update(
    tenantId: string,
    id: string,
    dto: UpdateJobDto,
  ): Promise<JobDto> {
    await this.assertExists(tenantId, id);

    const job = await this.prisma.job.update({
      where: { id },
      data: {
        title: dto.title,
        description: dto.description,
        department: dto.department,
        location: dto.location,
        employmentType: dto.employmentType,
        status: dto.status,
      },
      include: { stages: true, _count: { select: { applications: true } } },
    });

    // Content that affects the embedding changed -> re-vectorise + rescore.
    if (
      dto.title !== undefined ||
      dto.description !== undefined ||
      dto.department !== undefined ||
      dto.location !== undefined
    ) {
      await this.queue.enqueueEmbedJob({ tenantId, jobId: id });
    }

    return mapJob(job);
  }

  async remove(tenantId: string, id: string): Promise<void> {
    await this.assertExists(tenantId, id);
    await this.prisma.job.delete({ where: { id } });
  }

  /** Kanban data: stages (ordered) each with their applications. */
  async pipeline(tenantId: string, id: string): Promise<PipelineView> {
    const job = await this.prisma.job.findFirst({
      where: { id, tenantId },
      include: {
        _count: { select: { applications: true } },
        stages: {
          orderBy: { order: 'asc' },
          include: {
            applications: {
              include: { candidate: true },
              orderBy: [{ fitScore: 'desc' }, { createdAt: 'asc' }],
            },
          },
        },
      },
    });
    if (!job) {
      throw new NotFoundException('Job not found');
    }

    return {
      job: mapJob(job),
      stages: job.stages.map((stage) => ({
        id: stage.id,
        name: stage.name,
        order: stage.order,
        applications: stage.applications.map(mapApplication),
      })),
    };
  }

  private async assertExists(tenantId: string, id: string): Promise<void> {
    const count = await this.prisma.job.count({ where: { id, tenantId } });
    if (count === 0) {
      throw new NotFoundException('Job not found');
    }
  }
}
