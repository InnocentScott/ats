/**
 * Seeds a demo tenant with users, jobs, candidates, and applications, then
 * computes embeddings + fit scores locally (mirrors what the BullMQ worker does)
 * so the matching features are populated without running the worker.
 *
 * Demo logins (password for all: `password123`):
 *   owner@demo.test       (OWNER)
 *   recruiter@demo.test   (RECRUITER)
 *   manager@demo.test     (HIRING_MANAGER)
 * Careers page: /careers/demo
 */
import 'dotenv/config';
import { Candidate, Prisma, PrismaClient } from '@prisma/client';
import * as argon2 from 'argon2';
import { MockEmbeddingProvider } from '../src/integrations/embeddings/mock-embedding.provider';
import { toVectorLiteral } from '../src/integrations/embeddings/embedding-provider.interface';

const prisma = new PrismaClient();
const DIMENSIONS = Number(process.env.EMBEDDING_DIMENSIONS ?? 384);
const embedder = new MockEmbeddingProvider(DIMENSIONS);

const STAGES = ['Applied', 'Screening', 'Interview', 'Offer', 'Hired'];

async function main(): Promise<void> {
  const passwordHash = await argon2.hash('password123');

  // Fresh start for the demo tenant (cascades to all child rows).
  await prisma.tenant.deleteMany({ where: { slug: 'demo' } });

  const tenant = await prisma.tenant.create({
    data: { name: 'Northwind Talent', slug: 'demo' },
  });
  const tenantId = tenant.id;

  await prisma.user.createMany({
    data: [
      { tenantId, email: 'owner@demo.test', name: 'Olivia Owner', passwordHash, role: 'OWNER' },
      { tenantId, email: 'recruiter@demo.test', name: 'Rita Recruiter', passwordHash, role: 'RECRUITER' },
      { tenantId, email: 'manager@demo.test', name: 'Manny Manager', passwordHash, role: 'HIRING_MANAGER' },
    ],
  });

  const jobSeeds = [
    {
      title: 'Senior Backend Engineer',
      department: 'Engineering',
      location: 'Remote (US)',
      employmentType: 'FULL_TIME' as const,
      description:
        'Build scalable Node.js and TypeScript services with PostgreSQL and Redis. ' +
        'Experience with NestJS, Prisma, BullMQ, Docker and Kubernetes is a strong plus. ' +
        'You will design multi-tenant APIs and own performance and reliability.',
    },
    {
      title: 'Frontend Engineer',
      department: 'Engineering',
      location: 'Berlin, DE',
      employmentType: 'FULL_TIME' as const,
      description:
        'Craft delightful UIs with React, Next.js, TypeScript and Tailwind CSS. ' +
        'Care about accessibility, performance and clean component architecture.',
    },
    {
      title: 'Product Manager',
      department: 'Product',
      location: 'Remote (EU)',
      employmentType: 'FULL_TIME' as const,
      description:
        'Drive product strategy and roadmap. Strong communication, agile and scrum ' +
        'experience, and a track record of leadership shipping B2B SaaS products.',
    },
    {
      title: 'DevOps Engineer',
      department: 'Platform',
      location: 'Remote (Global)',
      employmentType: 'CONTRACT' as const,
      description:
        'Own CI/CD, infrastructure as code with Terraform, Docker and Kubernetes on AWS. ' +
        'Improve observability and developer experience across the platform.',
    },
  ];

  const jobs: Prisma.JobGetPayload<{ include: { stages: true } }>[] = [];
  for (const seed of jobSeeds) {
    const job = await prisma.job.create({
      data: {
        tenantId,
        ...seed,
        status: 'OPEN',
        stages: {
          create: STAGES.map((name, order) => ({ tenantId, name, order })),
        },
      },
      include: { stages: { orderBy: { order: 'asc' } } },
    });
    jobs.push(job);
  }

  const candidateSeeds = [
    {
      firstName: 'Ava', lastName: 'Nguyen', email: 'ava.nguyen@example.com',
      headline: 'Senior Backend Engineer',
      skills: ['typescript', 'node.js', 'nestjs', 'postgresql', 'redis', 'docker', 'prisma'],
      resumeText:
        'Ava Nguyen\nSenior Backend Engineer\nava.nguyen@example.com\n+1 555 0101\n' +
        'Eight years building scalable Node.js and TypeScript backends with NestJS, ' +
        'Prisma, PostgreSQL, Redis and BullMQ. Designed multi-tenant SaaS APIs and ' +
        'led migrations to Docker and Kubernetes.',
    },
    {
      firstName: 'Liam', lastName: 'Schmidt', email: 'liam.schmidt@example.com',
      headline: 'Frontend Engineer',
      skills: ['react', 'next.js', 'typescript', 'tailwind', 'graphql'],
      resumeText:
        'Liam Schmidt\nFrontend Engineer\nliam.schmidt@example.com\n' +
        'Five years crafting React and Next.js applications with TypeScript and ' +
        'Tailwind CSS. Strong focus on accessibility and performance.',
    },
    {
      firstName: 'Sofia', lastName: 'Rossi', email: 'sofia.rossi@example.com',
      headline: 'Product Manager, B2B SaaS',
      skills: ['product management', 'agile', 'scrum', 'leadership', 'communication'],
      resumeText:
        'Sofia Rossi\nProduct Manager\nsofia.rossi@example.com\n' +
        'Led product strategy and roadmap for B2B SaaS platforms. Agile and scrum ' +
        'practitioner with strong leadership and communication skills.',
    },
    {
      firstName: 'Noah', lastName: 'Patel', email: 'noah.patel@example.com',
      headline: 'DevOps / Platform Engineer',
      skills: ['terraform', 'kubernetes', 'docker', 'aws', 'ci/cd', 'linux'],
      resumeText:
        'Noah Patel\nDevOps Engineer\nnoah.patel@example.com\n' +
        'Built CI/CD pipelines and infrastructure as code with Terraform, Docker and ' +
        'Kubernetes on AWS. Passionate about observability and developer experience.',
    },
    {
      firstName: 'Mia', lastName: 'Johansson', email: 'mia.johansson@example.com',
      headline: 'Full-stack Engineer',
      skills: ['typescript', 'react', 'node.js', 'postgresql', 'next.js'],
      resumeText:
        'Mia Johansson\nFull-stack Engineer\nmia.johansson@example.com\n' +
        'Full-stack developer comfortable across React/Next.js front ends and ' +
        'Node.js/PostgreSQL back ends in TypeScript.',
    },
    {
      firstName: 'Ethan', lastName: 'Brown', email: 'ethan.brown@example.com',
      headline: 'Backend Engineer (Go)',
      skills: ['go', 'golang', 'postgresql', 'kafka', 'docker'],
      resumeText:
        'Ethan Brown\nBackend Engineer\nethan.brown@example.com\n' +
        'Backend engineer specialising in Go microservices with PostgreSQL, Kafka and Docker.',
    },
    {
      firstName: 'Chloe', lastName: 'Martin', email: 'chloe.martin@example.com',
      headline: 'UX-minded Frontend Developer',
      skills: ['react', 'typescript', 'tailwind', 'svelte'],
      resumeText:
        'Chloe Martin\nFrontend Developer\nchloe.martin@example.com\n' +
        'Frontend developer with a strong design sensibility. React, TypeScript, ' +
        'Tailwind and Svelte.',
    },
    {
      firstName: 'Daniel', lastName: 'Lee', email: 'daniel.lee@example.com',
      headline: 'Engineering Manager',
      skills: ['leadership', 'node.js', 'typescript', 'agile', 'communication'],
      resumeText:
        'Daniel Lee\nEngineering Manager\ndaniel.lee@example.com\n' +
        'Engineering manager with a hands-on Node.js/TypeScript background. Agile ' +
        'leadership and clear communication.',
    },
  ];

  const candidates: Candidate[] = [];
  for (const seed of candidateSeeds) {
    const candidate = await prisma.candidate.create({
      data: {
        tenantId,
        firstName: seed.firstName,
        lastName: seed.lastName,
        email: seed.email,
        headline: seed.headline,
        skills: seed.skills,
        resumeText: seed.resumeText,
        source: 'SOURCED',
        parsedAt: new Date(),
      },
    });
    candidates.push(candidate);
  }

  // --- Embeddings (what the worker would compute) ---------------------------
  for (const job of jobs) {
    const vector = await embedder.embed(
      [job.title, job.department, job.location, job.description]
        .filter(Boolean)
        .join('\n'),
    );
    await prisma.$executeRawUnsafe(
      `UPDATE jobs SET embedding = $1::vector WHERE id = $2::uuid`,
      toVectorLiteral(vector),
      job.id,
    );
  }
  for (const candidate of candidates) {
    const vector = await embedder.embed(
      [candidate.headline, candidate.skills.join(', '), candidate.resumeText]
        .filter(Boolean)
        .join('\n'),
    );
    await prisma.$executeRawUnsafe(
      `UPDATE candidates SET embedding = $1::vector WHERE id = $2::uuid`,
      toVectorLiteral(vector),
      candidate.id,
    );
  }

  // --- Applications: add a few candidates to each job's first stage ---------
  const apply = async (jobIdx: number, candidateIdx: number) => {
    const job = jobs[jobIdx];
    await prisma.application.create({
      data: {
        tenantId,
        jobId: job.id,
        candidateId: candidates[candidateIdx].id,
        stageId: job.stages[0].id,
      },
    });
  };

  await apply(0, 0); // Backend role <- Ava
  await apply(0, 5); // Backend role <- Ethan (Go)
  await apply(0, 4); // Backend role <- Mia (full-stack)
  await apply(1, 1); // Frontend role <- Liam
  await apply(1, 6); // Frontend role <- Chloe
  await apply(2, 2); // PM role <- Sofia
  await apply(3, 3); // DevOps role <- Noah

  // --- Fit scores: cosine similarity * 100 for every application -----------
  await prisma.$executeRawUnsafe(`
    UPDATE applications a
    SET fit_score = ROUND((1 - (c.embedding <=> j.embedding))::numeric * 100, 2)
    FROM candidates c, jobs j
    WHERE a.candidate_id = c.id AND a.job_id = j.id
      AND c.embedding IS NOT NULL AND j.embedding IS NOT NULL
  `);

  console.log('✓ Seed complete.');
  console.log('  Tenant: Northwind Talent (slug: demo)');
  console.log('  Login:  owner@demo.test / password123');
  console.log('  Careers: http://localhost:3000/careers/demo');
}

main()
  .catch((err) => {
    console.error('✗ Seed failed:', err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
