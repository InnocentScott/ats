import { Env } from './env.validation';

/**
 * Typed config tree. Access via `configService.get('jwt.accessSecret', { infer: true })`.
 */
export interface AppConfig {
  nodeEnv: Env['NODE_ENV'];
  port: number;
  corsOrigins: string[];
  database: { url: string };
  redis: { host: string; port: number };
  jwt: {
    accessSecret: string;
    refreshSecret: string;
    accessTtl: string;
    refreshTtl: string;
  };
  ai: {
    resumeParser: Env['RESUME_PARSER'];
    affindaApiKey?: string;
    embeddingProvider: Env['EMBEDDING_PROVIDER'];
    embeddingDimensions: number;
    openaiApiKey?: string;
  };
}

export function configuration(): AppConfig {
  const env = process.env as unknown as Env;
  return {
    nodeEnv: env.NODE_ENV,
    port: Number(env.API_PORT),
    corsOrigins: String(env.CORS_ORIGINS)
      .split(',')
      .map((o) => o.trim())
      .filter(Boolean),
    database: { url: env.DATABASE_URL },
    redis: { host: env.REDIS_HOST, port: Number(env.REDIS_PORT) },
    jwt: {
      accessSecret: env.JWT_ACCESS_SECRET,
      refreshSecret: env.JWT_REFRESH_SECRET,
      accessTtl: env.JWT_ACCESS_TTL,
      refreshTtl: env.JWT_REFRESH_TTL,
    },
    ai: {
      resumeParser: env.RESUME_PARSER,
      affindaApiKey: env.AFFINDA_API_KEY,
      embeddingProvider: env.EMBEDDING_PROVIDER,
      embeddingDimensions: Number(env.EMBEDDING_DIMENSIONS),
      openaiApiKey: env.OPENAI_API_KEY,
    },
  };
}
