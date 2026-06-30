import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
} from '@nestjs/common';
import { Public } from '../common/decorators/public.decorator';
import { CareersService } from './careers.service';
import { ApplyDto } from './dto/apply.dto';

@Public()
@Controller('careers')
export class CareersController {
  constructor(private readonly careers: CareersService) {}

  @Get(':slug')
  list(@Param('slug') slug: string) {
    return this.careers.listOpenJobs(slug);
  }

  @Get(':slug/jobs/:jobId')
  job(
    @Param('slug') slug: string,
    @Param('jobId', ParseUUIDPipe) jobId: string,
  ) {
    return this.careers.getOpenJob(slug, jobId);
  }

  @Post(':slug/jobs/:jobId/apply')
  apply(
    @Param('slug') slug: string,
    @Param('jobId', ParseUUIDPipe) jobId: string,
    @Body() dto: ApplyDto,
  ) {
    return this.careers.apply(slug, jobId, dto);
  }
}
