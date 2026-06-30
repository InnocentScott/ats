import { Global, Module } from '@nestjs/common';
import { MatchingModule } from '../matching/matching.module';
import { AtsWorker } from './ats.worker';
import { QueueService } from './queue.service';
import { redisConnectionProvider } from './redis.provider';

/**
 * Async job infrastructure (BullMQ over Redis). Exports the producer
 * (QueueService) so feature modules can offload work; the worker runs in-process.
 */
@Global()
@Module({
  imports: [MatchingModule],
  providers: [redisConnectionProvider, QueueService, AtsWorker],
  exports: [QueueService],
})
export class QueueModule {}
