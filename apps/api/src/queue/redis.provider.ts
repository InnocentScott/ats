import { Provider } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ConnectionOptions } from 'bullmq';
import { AppConfig } from '../config/configuration';

export const REDIS_CONNECTION = Symbol('REDIS_CONNECTION');

export const redisConnectionProvider: Provider = {
  provide: REDIS_CONNECTION,
  inject: [ConfigService],
  useFactory: (config: ConfigService<AppConfig, true>): ConnectionOptions => {
    const redis = config.get('redis', { infer: true });
    return {
      host: redis.host,
      port: redis.port,
      // Required by BullMQ for blocking commands.
      maxRetriesPerRequest: null,
    };
  },
};
