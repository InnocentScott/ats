import {
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { Prisma, PrismaClient } from '@prisma/client';

/**
 * PrismaService — the single DB gateway.
 *
 * Tenant isolation (see CLAUDE.md + prisma/rls.sql):
 *   - Feature services always pass `tenantId` in their `where` clauses (primary guard).
 *   - `withTenant()` additionally sets the transaction-local `app.current_tenant_id`
 *     GUC that the RLS policies key off. Use it for raw SQL (e.g. pgvector queries)
 *     so the safety net applies there too.
 */
@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  private readonly logger = new Logger(PrismaService.name);

  async onModuleInit(): Promise<void> {
    await this.$connect();
    this.logger.log('Connected to PostgreSQL');
  }

  async onModuleDestroy(): Promise<void> {
    await this.$disconnect();
  }

  /**
   * Runs `fn` inside a transaction with the tenant GUC set. The GUC is
   * transaction-local (`set_config(..., true)`) so it never leaks across pooled
   * connections.
   */
  async withTenant<T>(
    tenantId: string,
    fn: (tx: Prisma.TransactionClient) => Promise<T>,
  ): Promise<T> {
    return this.$transaction(async (tx) => {
      await tx.$executeRaw`SELECT set_config('app.current_tenant_id', ${tenantId}, true)`;
      return fn(tx);
    });
  }
}
