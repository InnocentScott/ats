import { Job, PipelineStage } from '@prisma/client';

export interface PipelineStageDto {
  id: string;
  name: string;
  order: number;
}

export interface JobDto {
  id: string;
  title: string;
  description: string;
  department: string | null;
  location: string | null;
  employmentType: string;
  status: string;
  stages: PipelineStageDto[];
  applicationCount: number;
  createdAt: string;
}

export function mapStage(s: PipelineStage): PipelineStageDto {
  return { id: s.id, name: s.name, order: s.order };
}

export function mapJob(
  job: Job & { stages?: PipelineStage[]; _count?: { applications: number } },
): JobDto {
  return {
    id: job.id,
    title: job.title,
    description: job.description,
    department: job.department,
    location: job.location,
    employmentType: job.employmentType,
    status: job.status,
    stages: (job.stages ?? [])
      .slice()
      .sort((a, b) => a.order - b.order)
      .map(mapStage),
    applicationCount: job._count?.applications ?? 0,
    createdAt: job.createdAt.toISOString(),
  };
}
