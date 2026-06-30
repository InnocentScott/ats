import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { Paginated, paginate } from '../common/dto/pagination.dto';
import { PrismaService } from '../prisma/prisma.service';
import { QueueService } from '../queue/queue.service';
import { CandidateDto, mapCandidate } from './candidate.serializer';
import { AttachResumeDto } from './dto/attach-resume.dto';
import { CreateCandidateDto } from './dto/create-candidate.dto';
import { ListCandidatesQueryDto } from './dto/list-candidates.query.dto';
import { UpdateCandidateDto } from './dto/update-candidate.dto';

@Injectable()
export class CandidatesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly queue: QueueService,
  ) {}

  async create(
    tenantId: string,
    dto: CreateCandidateDto,
  ): Promise<CandidateDto> {
    const candidate = await this.prisma.candidate.create({
      data: {
        tenantId,
        firstName: dto.firstName,
        lastName: dto.lastName,
        email: dto.email.toLowerCase(),
        phone: dto.phone,
        headline: dto.headline,
        skills: dto.skills ?? [],
        resumeText: dto.resumeText,
        source: dto.source ?? 'DIRECT',
      },
    });

    await this.enqueueEnrichment(tenantId, candidate.id, {
      hasResume: Boolean(dto.resumeText),
      hasProfile: Boolean(dto.headline || dto.skills?.length),
    });

    return mapCandidate(candidate);
  }

  async findAll(
    tenantId: string,
    query: ListCandidatesQueryDto,
  ): Promise<Paginated<CandidateDto>> {
    const q = query.q?.trim();
    const where: Prisma.CandidateWhereInput = {
      tenantId,
      ...(q
        ? {
            OR: [
              { firstName: { contains: q, mode: 'insensitive' } },
              { lastName: { contains: q, mode: 'insensitive' } },
              { email: { contains: q, mode: 'insensitive' } },
              { headline: { contains: q, mode: 'insensitive' } },
              { skills: { has: q } },
            ],
          }
        : {}),
    };

    const [rows, total] = await this.prisma.$transaction([
      this.prisma.candidate.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: query.skip,
        take: query.limit,
      }),
      this.prisma.candidate.count({ where }),
    ]);

    return paginate(rows.map(mapCandidate), total, query);
  }

  async findOne(tenantId: string, id: string): Promise<CandidateDto> {
    const candidate = await this.prisma.candidate.findFirst({
      where: { id, tenantId },
    });
    if (!candidate) {
      throw new NotFoundException('Candidate not found');
    }
    return mapCandidate(candidate);
  }

  async update(
    tenantId: string,
    id: string,
    dto: UpdateCandidateDto,
  ): Promise<CandidateDto> {
    await this.assertExists(tenantId, id);

    const candidate = await this.prisma.candidate.update({
      where: { id },
      data: {
        firstName: dto.firstName,
        lastName: dto.lastName,
        email: dto.email?.toLowerCase(),
        phone: dto.phone,
        headline: dto.headline,
        skills: dto.skills,
        resumeText: dto.resumeText,
        source: dto.source,
      },
    });

    await this.enqueueEnrichment(tenantId, id, {
      hasResume: dto.resumeText !== undefined,
      hasProfile: dto.headline !== undefined || dto.skills !== undefined,
    });

    return mapCandidate(candidate);
  }

  /** Attaches resume text and kicks off parse + embed + rescore. */
  async attachResume(
    tenantId: string,
    id: string,
    dto: AttachResumeDto,
  ): Promise<CandidateDto> {
    await this.assertExists(tenantId, id);
    const candidate = await this.prisma.candidate.update({
      where: { id },
      data: { resumeText: dto.resumeText, parsedAt: null },
    });
    await this.queue.enqueueParseResume({ tenantId, candidateId: id });
    return mapCandidate(candidate);
  }

  private async enqueueEnrichment(
    tenantId: string,
    candidateId: string,
    opts: { hasResume: boolean; hasProfile: boolean },
  ): Promise<void> {
    if (opts.hasResume) {
      await this.queue.enqueueParseResume({ tenantId, candidateId });
    } else if (opts.hasProfile) {
      // No resume to parse, but there's enough to embed (headline + skills).
      await this.queue.enqueueEmbedCandidate({ tenantId, candidateId });
    }
  }

  private async assertExists(tenantId: string, id: string): Promise<void> {
    const count = await this.prisma.candidate.count({
      where: { id, tenantId },
    });
    if (count === 0) {
      throw new NotFoundException('Candidate not found');
    }
  }
}
