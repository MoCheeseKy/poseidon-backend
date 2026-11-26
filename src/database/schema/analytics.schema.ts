import {
  doublePrecision,
  integer,
  jsonb,
  pgTable,
  timestamp,
  uniqueIndex,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core';
import { timeRangeEnum, vehicleTypeEnum } from './enums.schema.js';
import { parkingLocations } from './parkings.schema.js';

export interface OccupancyBarDataJson {
  time: string;
  percentage: number;
  isPeak: boolean;
  peakBadgeText?: string | null;
  barColorHex: string;
}

export interface BusyTimeSlotJson {
  number: string;
  title: string;
  subtitle: string;
  level: 'padat' | 'menengah' | 'rendah';
  progress: number;
}

export const activityAnalyticsSnapshots = pgTable(
  'activity_analytics_snapshots',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    vehicleType: vehicleTypeEnum('vehicle_type').notNull(),
    timeRange: timeRangeEnum('time_range').notNull(),
    avgOccupancy: integer('avg_occupancy').notNull(),
    avgOccupancyUnit: varchar('avg_occupancy_unit', { length: 32 })
      .notNull()
      .default('%'),
    avgOccupancySub: varchar('avg_occupancy_sub', { length: 255 }).notNull(),
    monitoredAreas: integer('monitored_areas').notNull(),
    monitoredAreasUnit: varchar('monitored_areas_unit', { length: 32 })
      .notNull()
      .default('Lokasi'),
    monitoredAreasSub: varchar('monitored_areas_sub', {
      length: 255,
    }).notNull(),
    peakTime: varchar('peak_time', { length: 64 }).notNull(),
    peakTimeSub: varchar('peak_time_sub', { length: 255 }).notNull(),
    chartTitle: varchar('chart_title', { length: 255 }).notNull(),
    chartSubtitle: varchar('chart_subtitle', { length: 255 }).notNull(),
    bars: jsonb('bars').$type<OccupancyBarDataJson[]>().notNull(),
    busySlots: jsonb('busy_slots').$type<BusyTimeSlotJson[]>().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    uniqueIndex('activity_analytics_vehicle_range_uidx').on(
      table.vehicleType,
      table.timeRange,
    ),
  ],
);

export const parkingOccupancyLogs = pgTable('parking_occupancy_logs', {
  id: uuid('id').defaultRandom().primaryKey(),
  parkingLocationId: varchar('parking_location_id', { length: 64 })
    .notNull()
    .references(() => parkingLocations.id, { onDelete: 'cascade' }),
  vehicleType: vehicleTypeEnum('vehicle_type').notNull(),
  occupiedSlots: integer('occupied_slots').notNull(),
  totalSlots: integer('total_slots').notNull(),
  occupancyRatio: doublePrecision('occupancy_ratio').notNull(),
  recordedAt: timestamp('recorded_at', { withTimezone: true })
    .notNull()
    .defaultNow(),
});
