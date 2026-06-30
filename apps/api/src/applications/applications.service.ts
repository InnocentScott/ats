import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { MatchingService } from '../matching/matching.service';
import { ApplicationDto, mapApplication } from './application.serializer';
import { CreateApplicationDto } from './dto/create-application.dto';

@Injectable()
export class ApplicationsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly matching: MatchingService,
  ) {}

  /** Adds a candidate to a job's pipeline at its first stage. */
  async create(
    tenantId: string,
    dto: CreateApplicationDto,
  ): Promise<ApplicationDto> {
    const [job, candidate] = await Promise.all([
      this.prisma.job.findFirst({
        where: { id: dto.jobId, tenantId },
        include: { stages: { orderBy: { order: 'asc' }, take: 1 } },
      }),
      this.prisma.candidate.count({
        where: { id: dto.candidateId, tenantId },
      }),
    ]);

    if (!job) {
      throw new NotFoundException('Job not found');
    }
    if (candidate === 0) {
      throw new NotFoundException('Candidate not found');
    }
    const firstStage = job.stages[0];
    if (!firstStage) {
      throw new BadRequestException('Job has no pipeline stages');
    }

    const existing = await this.prisma.application.findUnique({
      where: {
        jobId_candidateId: { jobId: dto.jobId, candidateId: dto.candidateId },
      },
    });
    if (existing) {
      throw new ConflictException(
        'This candidate has already been added to the job',
      );
    }

    const application = await this.prisma.application.create({
      data: {
        tenantId,
        jobId: dto.jobId,
        candidateId: dto.candidateId,
        stageId: firstStage.id,
      },
      include: { candidate: true },
    });

    // Compute the fit score now if both embeddings already exist.
    await this.matching.rescoreCandidate(tenantId, dto.candidateId);

    const fresh = await this.prisma.application.findUnique({
      where: { id: application.id },
      include: { candidate: true },
    });
    return mapApplication(fresh ?? application);
  }

  /** Moves an application to another stage of the same job (Kanban drag). */
  async moveStage(
    tenantId: string,
    applicationId: string,
    stageId: string,
  ): Promise<ApplicationDto> {
    const application = await this.prisma.application.findFirst({
      where: { id: applicationId, tenantId },
    });
    if (!application) {
      throw new NotFoundException('Application not found');
    }

    const stage = await this.prisma.pipelineStage.findFirst({
      where: { id: stageId, tenantId, jobId: application.jobId },
    });
    if (!stage) {
      throw new BadRequestException('Stage does not belong to this job');
    }

    const updated = await this.prisma.application.update({
      where: { id: applicationId },
      data: { stageId },
      include: { candidate: true },
    });
    return mapApplication(updated);
  }
}
