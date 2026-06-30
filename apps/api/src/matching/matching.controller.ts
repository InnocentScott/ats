import { Controller, Get, Param, ParseUUIDPipe, Query } from '@nestjs/common';
import { Type } from 'class-transformer';
import { IsInt, IsOptional, Max, Min } from 'class-validator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { AuthUser } from '../common/types/auth-user';
import { MatchingService } from './matching.service';

class MatchQueryDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(50)
  limit = 10;
}

@Controller()
export class MatchingController {
  constructor(private readonly matching: MatchingService) {}

  @Get('jobs/:id/matches')
  candidatesForJob(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseUUIDPipe) jobId: string,
    @Query() query: MatchQueryDto,
  ) {
    return this.matching.candidatesForJob(user.tenantId, jobId, query.limit);
  }

  @Get('candidates/:id/matches')
  jobsForCandidate(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseUUIDPipe) candidateId: string,
    @Query() query: MatchQueryDto,
  ) {
    return this.matching.jobsForCandidate(
      user.tenantId,
      candidateId,
      query.limit,
    );
  }
}
