import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { and, eq } from 'drizzle-orm';
import { DRIZZLE_DB, type DrizzleDb } from '../../database/database.module.js';
import { activityAnalyticsSnapshots } from '../../database/schema/analytics.schema.js';
import type { ActivityAnalyticsQueryDto } from './dto/analytics.dto.js';

@Injectable()
export class AnalyticsService {
  constructor(@Inject(DRIZZLE_DB) private readonly db: DrizzleDb) {}

  async getActivityAnalytics(query: ActivityAnalyticsQueryDto) {
    const [snapshot] = await this.db
      .select()
      .from(activityAnalyticsSnapshots)
      .where(
        and(
          eq(activityAnalyticsSnapshots.vehicleType, query.vehicleType),
          eq(activityAnalyticsSnapshots.timeRange, query.timeRange),
        ),
      );

    if (!snapshot) {
      throw new NotFoundException('Data analitik aktivitas belum tersedia.');
    }

    return {
      vehicleType: snapshot.vehicleType,
      timeRange: snapshot.timeRange,
      avgOccupancy: snapshot.avgOccupancy,
      avgOccupancyUnit: snapshot.avgOccupancyUnit,
      avgOccupancySub: snapshot.avgOccupancySub,
      monitoredAreas: snapshot.monitoredAreas,
      monitoredAreasUnit: snapshot.monitoredAreasUnit,
      monitoredAreasSub: snapshot.monitoredAreasSub,
      peakTime: snapshot.peakTime,
      peakTimeSub: snapshot.peakTimeSub,
      chartTitle: snapshot.chartTitle,
      chartSubtitle: snapshot.chartSubtitle,
      bars: snapshot.bars,
      busySlots: snapshot.busySlots,
      updatedAt: snapshot.updatedAt,
    };
  }
}
