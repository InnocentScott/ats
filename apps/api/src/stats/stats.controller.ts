import { Controller, Get } from '@nestjs/common';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { AuthUser } from '../common/types/auth-user';
import { StatsService } from './stats.service';

@Controller('dashboard')
export class StatsController {
  constructor(private readonly stats: StatsService) {}

  @Get('stats')
  dashboard(@CurrentUser() user: AuthUser) {
    return this.stats.dashboard(user.tenantId);
  }
}
