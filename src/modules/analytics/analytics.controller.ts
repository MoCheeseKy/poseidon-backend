import { Controller, Get, Query } from '@nestjs/common';
import { ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { Public } from '../../common/decorators/public.decorator.js';
import { AnalyticsService } from './analytics.service.js';
import {
  activityAnalyticsQuerySchema,
  type ActivityAnalyticsQueryDto,
} from './dto/analytics.dto.js';

@ApiTags('Analytics')
@Public()
@Controller('analytics')
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Get('activity')
  @ApiOperation({
    summary: 'Analitik okupansi parkir kampus (7 / 30 hari, motor / mobil)',
  })
  @ApiQuery({ name: 'vehicleType', required: false, enum: ['motor', 'mobil'] })
  @ApiQuery({ name: 'timeRange', required: false, enum: ['days7', 'days30'] })
  getActivityAnalytics(
    @Query({ schema: activityAnalyticsQuerySchema })
    query: ActivityAnalyticsQueryDto,
  ) {
    return this.analyticsService.getActivityAnalytics(query);
  }
}
