import {
  doublePrecision,
  integer,
  pgTable,
  timestamp,
  uniqueIndex,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core';
import { parkingStatusEnum, vehicleTypeEnum } from './enums.schema.js';
import { users } from './users.schema.js';

export const parkingLocations = pgTable('parking_locations', {
  id: varchar('id', { length: 64 }).primaryKey(),
  name: varchar('name', { length: 255 }).notNull(),
  mapName: varchar('map_name', { length: 120 }),
  subArea: varchar('sub_area', { length: 255 }).notNull().default(''),
  gateInfo: varchar('gate_info', { length: 255 })
    .notNull()
    .default('Masuk Dari Gate 1'),
  vehicleType: vehicleTypeEnum('vehicle_type').notNull(),
  availableSlots: integer('available_slots').notNull(),
  occupiedSlots: integer('occupied_slots').notNull(),
  totalSlots: integer('total_slots').notNull(),
  status: parkingStatusEnum('status').notNull(),
  customStatusText: varchar('custom_status_text', { length: 120 }),
  latitude: doublePrecision('latitude').notNull(),
  longitude: doublePrecision('longitude').notNull(),
  relativeMapX: doublePrecision('relative_map_x').notNull().default(0),
  relativeMapY: doublePrecision('relative_map_y').notNull().default(0),
  mapLabel: varchar('map_label', { length: 120 }).notNull().default(''),
  lastSensorUpdateAt: timestamp('last_sensor_update_at', { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const userFavoriteParkings = pgTable(
  'user_favorite_parkings',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    parkingLocationId: varchar('parking_location_id', { length: 64 })
      .notNull()
      .references(() => parkingLocations.id, { onDelete: 'cascade' }),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    uniqueIndex('user_favorite_parkings_user_loc_uidx').on(
      table.userId,
      table.parkingLocationId,
    ),
  ],
);
