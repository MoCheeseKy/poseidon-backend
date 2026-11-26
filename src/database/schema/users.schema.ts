import {
  boolean,
  pgTable,
  timestamp,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core';
import { vehicleTypeEnum } from './enums.schema.js';

export const users = pgTable('users', {
  id: uuid('id').defaultRandom().primaryKey(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  passwordHash: varchar('password_hash', { length: 255 }).notNull(),
  fullName: varchar('full_name', { length: 255 }).notNull(),
  nim: varchar('nim', { length: 50 }).unique(),
  faculty: varchar('faculty', { length: 255 }).notNull().default(''),
  studyProgram: varchar('study_program', { length: 255 }).notNull().default(''),
  phoneNumber: varchar('phone_number', { length: 50 }).notNull().default(''),
  isSsoVerified: boolean('is_sso_verified').notNull().default(true),
  role: varchar('role', { length: 32 }).notNull().default('student'),
  createdAt: timestamp('created_at', { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const userVehicles = pgTable('user_vehicles', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  name: varchar('name', { length: 255 }).notNull(),
  plateNumber: varchar('plate_number', { length: 50 }).notNull(),
  vehicleType: vehicleTypeEnum('vehicle_type').notNull(),
  colorLabel: varchar('color_label', { length: 100 })
    .notNull()
    .default('Hitam'),
  isPrimary: boolean('is_primary').notNull().default(false),
  createdAt: timestamp('created_at', { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const userNotificationPreferences = pgTable(
  'user_notification_preferences',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .unique()
      .references(() => users.id, { onDelete: 'cascade' }),
    reportStatusUpdates: boolean('report_status_updates')
      .notNull()
      .default(true),
    parkingFullAlerts: boolean('parking_full_alerts').notNull().default(true),
    sensorOfflineAlerts: boolean('sensor_offline_alerts')
      .notNull()
      .default(true),
    campusTrafficInfo: boolean('campus_traffic_info').notNull().default(true),
    quietHoursEnabled: boolean('quiet_hours_enabled')
      .notNull()
      .default(false),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
);
