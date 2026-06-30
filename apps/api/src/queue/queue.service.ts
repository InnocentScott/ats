import {
  Inject,
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { ConnectionOptions, Queue } from 'bullmq';
import {
  ATS_QUEUE,
  AtsJob,
  EmbedCandidatePayload,
  EmbedJobPayload,
  ParseResumePayload,
} from './queue.constants';
import { REDIS_CONNECTION } from './redis.provider';

/**
 * Producer side of the async pipeline. Heavy work (resume parsing, embedding)
 * is offloaded here so request handlers stay fast (see PLAN.md — BullMQ).
 */
@Injectable()
export class QueueService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(QueueService.name);
  private queue!: Queue;

  constructor(
    @Inject(REDIS_CONNECTION) private readonly connection: ConnectionOptions,
  ) {}

  onModuleInit(): void {
    this.queue = new Queue(ATS_QUEUE, {
      connection: this.connection,
      defaultJobOptions: {
        attempts: 3,
        backoff: { type: 'exponential', delay: 2000 },
        removeOnComplete: 1000,
        removeOnFail: 5000,
      },
    });
  }

  async onModuleDestroy(): Promise<void> {
    await this.queue?.close();
  }

  async enqueueParseResume(payload: ParseResumePayload): Promise<void> {
    await this.queue.add(AtsJob.ParseResume, payload);
    this.logger.debug(`Enqueued parse-resume for ${payload.candidateId}`);
  }

  async enqueueEmbedCandidate(payload: EmbedCandidatePayload): Promise<void> {
    await this.queue.add(AtsJob.EmbedCandidate, payload);
  }

  async enqueueEmbedJob(payload: EmbedJobPayload): Promise<void> {
    await this.queue.add(AtsJob.EmbedJob, payload);
  }
}
