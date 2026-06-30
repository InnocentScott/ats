import {
  Inject,
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { ConnectionOptions, Job, Worker } from 'bullmq';
import { PrismaService } from '../prisma/prisma.service';
import { MatchingService } from '../matching/matching.service';
import {
  EMBEDDING_PROVIDER,
  EmbeddingProvider,
} from '../integrations/embeddings/embedding-provider.interface';
import {
  RESUME_PARSER,
  ResumeParser,
} from '../integrations/resume-parser/resume-parser.interface';
import { QueueService } from './queue.service';
import { REDIS_CONNECTION } from './redis.provider';
import {
  ATS_QUEUE,
  AtsJob,
  EmbedCandidatePayload,
  EmbedJobPayload,
  ParseResumePayload,
} from './queue.constants';

/**
 * Consumer side of the async pipeline. Idempotent processors:
 *   parse-resume   -> extract fields, then enqueue embed-candidate
 *   embed-candidate-> vectorise resume, store embedding, rescore applications
 *   embed-job      -> vectorise JD, store embedding, rescore applications
 */
@Injectable()
export class AtsWorker implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(AtsWorker.name);
  private worker!: Worker;

  constructor(
    @Inject(REDIS_CONNECTION) private readonly connection: ConnectionOptions,
    @Inject(EMBEDDING_PROVIDER) private readonly embeddings: EmbeddingProvider,
    @Inject(RESUME_PARSER) private readonly parser: ResumeParser,
    private readonly prisma: PrismaService,
    private readonly matching: MatchingService,
    private readonly queue: QueueService,
  ) {}

  onModuleInit(): void {
    this.worker = new Worker(
      ATS_QUEUE,
      async (job: Job) => {
        switch (job.name) {
          case AtsJob.ParseResume:
            return this.handleParseResume(job.data as ParseResumePayload);
          case AtsJob.EmbedCandidate:
            return this.handleEmbedCandidate(job.data as EmbedCandidatePayload);
          case AtsJob.EmbedJob:
            return this.handleEmbedJob(job.data as EmbedJobPayload);
          default:
            this.logger.warn(`Unknown job: ${job.name}`);
        }
      },
      { connection: this.connection, concurrency: 5 },
    );

    this.worker.on('failed', (job, err) =>
      this.logger.error(`Job ${job?.name} (${job?.id}) failed: ${err.message}`),
    );
    this.logger.log('ATS worker started');
  }

  async onModuleDestroy(): Promise<void> {
    await this.worker?.close();
  }

  private async handleParseResume({
    tenantId,
    candidateId,
  }: ParseResumePayload): Promise<void> {
    const candidate = await this.prisma.candidate.findFirst({
      where: { id: candidateId, tenantId },
    });
    if (!candidate?.resumeText) {
      return;
    }

    const parsed = await this.parser.parse(candidate.resumeText);
    const mergedSkills = [
      ...new Set([...candidate.skills, ...parsed.skills]),
    ];

    await this.prisma.candidate.update({
      where: { id: candidateId },
      data: {
        // Fill only missing contact fields; never clobber curated data.
        firstName: candidate.firstName || parsed.firstName || candidate.firstName,
        lastName: candidate.lastName || parsed.lastName || candidate.lastName,
        phone: candidate.phone ?? parsed.phone ?? null,
        headline: candidate.headline ?? parsed.headline ?? null,
        skills: mergedSkills,
        parsedAt: new Date(),
      },
    });

    await this.queue.enqueueEmbedCandidate({ tenantId, candidateId });
  }

  private async handleEmbedCandidate({
    tenantId,
    candidateId,
  }: EmbedCandidatePayload): Promise<void> {
    const candidate = await this.prisma.candidate.findFirst({
      where: { id: candidateId, tenantId },
    });
    if (!candidate) {
      return;
    }

    const text = [
      candidate.headline,
      candidate.skills.join(', '),
      candidate.resumeText,
    ]
      .filter(Boolean)
      .join('\n');

    const vector = await this.embeddings.embed(text);
    await this.matching.writeCandidateEmbedding(tenantId, candidateId, vector);
    await this.matching.rescoreCandidate(tenantId, candidateId);
  }

  private async handleEmbedJob({
    tenantId,
    jobId,
  }: EmbedJobPayload): Promise<void> {
    const job = await this.prisma.job.findFirst({
      where: { id: jobId, tenantId },
    });
    if (!job) {
      return;
    }

    const text = [job.title, job.department, job.location, job.description]
      .filter(Boolean)
      .join('\n');

    const vector = await this.embeddings.embed(text);
    await this.matching.writeJobEmbedding(tenantId, jobId, vector);
    await this.matching.rescoreJob(tenantId, jobId);
  }
}
