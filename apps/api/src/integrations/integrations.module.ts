import { Global, Logger, Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AppConfig } from '../config/configuration';
import {
  EMBEDDING_PROVIDER,
  EmbeddingProvider,
} from './embeddings/embedding-provider.interface';
import { MockEmbeddingProvider } from './embeddings/mock-embedding.provider';
import { OpenAiEmbeddingProvider } from './embeddings/openai-embedding.provider';
import {
  RESUME_PARSER,
  ResumeParser,
} from './resume-parser/resume-parser.interface';
import { MockResumeParser } from './resume-parser/mock-resume-parser';
import { AffindaResumeParser } from './resume-parser/affinda-resume-parser';

/**
 * Binds the configured AI providers. Defaults (mock) need no API keys so the
 * platform runs out of the box; production swaps via env (see .env.example).
 */
@Global()
@Module({
  providers: [
    {
      provide: EMBEDDING_PROVIDER,
      inject: [ConfigService],
      useFactory: (config: ConfigService<AppConfig, true>): EmbeddingProvider => {
        const ai = config.get('ai', { infer: true });
        const logger = new Logger('IntegrationsModule');
        if (ai.embeddingProvider === 'openai' && ai.openaiApiKey) {
          logger.log('Embeddings: OpenAI');
          return new OpenAiEmbeddingProvider(
            ai.embeddingDimensions,
            ai.openaiApiKey,
          );
        }
        logger.log('Embeddings: mock (deterministic local)');
        return new MockEmbeddingProvider(ai.embeddingDimensions);
      },
    },
    {
      provide: RESUME_PARSER,
      inject: [ConfigService],
      useFactory: (config: ConfigService<AppConfig, true>): ResumeParser => {
        const ai = config.get('ai', { infer: true });
        const logger = new Logger('IntegrationsModule');
        if (ai.resumeParser === 'affinda' && ai.affindaApiKey) {
          logger.log('Resume parser: Affinda');
          return new AffindaResumeParser(ai.affindaApiKey);
        }
        logger.log('Resume parser: mock (heuristic local)');
        return new MockResumeParser();
      },
    },
  ],
  exports: [EMBEDDING_PROVIDER, RESUME_PARSER],
})
export class IntegrationsModule {}
