import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

export interface DashboardStats {
  openJobs: number;
  totalJobs: number;
  totalCandidates: number;
  activeApplications: number;
}

@Injectable()
export class StatsService {
  constructor(private readonly prisma: PrismaService) {}

  async dashboard(tenantId: string): Promise<DashboardStats> {
    const [openJobs, totalJobs, totalCandidates, activeApplications] =
      await this.prisma.$transaction([
        this.prisma.job.count({ where: { tenantId, status: 'OPEN' } }),
        this.prisma.job.count({ where: { tenantId } }),
        this.prisma.candidate.count({ where: { tenantId } }),
        this.prisma.application.count({
          where: { tenantId, job: { status: 'OPEN' } },
        }),
      ]);

    return { openJobs, totalJobs, totalCandidates, activeApplications };
  }
}
