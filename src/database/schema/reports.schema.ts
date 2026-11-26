import { pgTable, text, timestamp, uuid, varchar } from 'drizzle-orm/pg-core';
import { reportStatusEnum } from './enums.schema.js';
import { parkingLocations } from './parkings.schema.js';
import { users } from './users.schema.js';

export const parkingReports = pgTable('parking_reports', {
  id: uuid('id').defaultRandom().primaryKey(),
  reportNumber: varchar('report_number', { length: 64 }).notNull().unique(),
  reporterId: uuid('reporter_id').references(() => users.id, {
    onDelete: 'set null',
  }),
  parkingLocationId: varchar('parking_location_id', { length: 64 }).references(
    () => parkingLocations.id,
    { onDelete: 'set null' },
  ),
  locationName: varchar('location_name', { length: 255 }),
  specificLocation: varchar('specific_location', { length: 255 }),
  category: varchar('category', { length: 120 }),
  title: varchar('title', { length: 255 }).notNull(),
  description: text('description').notNull(),
  status: reportStatusEnum('status').notNull().default('sedangDitinjau'),
  imageUrl: text('image_url'),
  attachmentFileName: varchar('attachment_file_name', { length: 255 }),
  attachmentBadge: varchar('attachment_badge', { length: 120 })
    .notNull()
    .default('Tanpa Lampiran'),
  notes: text('notes'),
  createdAt: timestamp('created_at', { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true })
    .notNull()
    .defaultNow(),
});
