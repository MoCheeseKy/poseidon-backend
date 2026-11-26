import {
  boolean,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core';
import { notificationCategoryEnum } from './enums.schema.js';
import { parkingReports } from './reports.schema.js';
import { users } from './users.schema.js';

export const notifications = pgTable('notifications', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id').references(() => users.id, { onDelete: 'cascade' }),
  title: varchar('title', { length: 255 }).notNull(),
  message: text('message').notNull(),
  fullDetail: text('full_detail').notNull(),
  categoryLabel: varchar('category_label', { length: 100 }).notNull(),
  categoryType: notificationCategoryEnum('category_type').notNull(),
  isUnread: boolean('is_unread').notNull().default(true),
  relatedReportId: uuid('related_report_id').references(
    () => parkingReports.id,
    { onDelete: 'set null' },
  ),
  createdAt: timestamp('created_at', { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const notificationReads = pgTable(
  'notification_reads',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    notificationId: uuid('notification_id')
      .notNull()
      .references(() => notifications.id, { onDelete: 'cascade' }),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    readAt: timestamp('read_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    uniqueIndex('notification_reads_notif_user_uidx').on(
      table.notificationId,
      table.userId,
    ),
  ],
);
