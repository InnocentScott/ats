/**
 * Applies prisma/rls.sql (pgvector columns, ANN indexes, RLS policies).
 * Run after `prisma migrate deploy`. Idempotent.
 */
import 'dotenv/config';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { Client } from 'pg';

async function main(): Promise<void> {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error('DATABASE_URL is not set');
  }

  const sql = readFileSync(join(__dirname, 'rls.sql'), 'utf8');
  const client = new Client({ connectionString });

  await client.connect();
  try {
    await client.query(sql);
    console.log('✓ rls.sql applied (pgvector columns, ANN indexes, RLS policies)');
  } finally {
    await client.end();
  }
}

main().catch((err) => {
  console.error('✗ Failed to apply rls.sql:', err);
  process.exit(1);
});
