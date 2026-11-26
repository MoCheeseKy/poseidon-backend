import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { desc, eq, isNull, or } from 'drizzle-orm';
import { DRIZZLE_DB, type DrizzleDb } from '../../database/database.module.js';
import {
  notificationReads,
  notifications,
} from '../../database/schema/notifications.schema.js';

@Injectable()
export class NotificationsService {
  constructor(@Inject(DRIZZLE_DB) private readonly db: DrizzleDb) {}

  async list(userId?: string, onlyUnread = false) {
    const condition = userId
      ? or(eq(notifications.userId, userId), isNull(notifications.userId))
      : isNull(notifications.userId);

    const [rows, readRows] = await Promise.all([
      this.db
        .select()
        .from(notifications)
        .where(condition)
        .orderBy(desc(notifications.createdAt)),
      userId
        ? this.db
            .select({ notificationId: notificationReads.notificationId })
            .from(notificationReads)
            .where(eq(notificationReads.userId, userId))
        : Promise.resolve([]),
    ]);

    const readBroadcastIds = new Set(readRows.map((r) => r.notificationId));
    const now = new Date();
    const todayDateKey = this.formatJakartaDateKey(now);

    const mapped = rows.map((row) => {
      const isUnread =
        row.userId === null && userId
          ? row.isUnread && !readBroadcastIds.has(row.id)
          : row.isUnread;

      const created = new Date(row.createdAt);
      const section =
        this.formatJakartaDateKey(created) === todayDateKey
          ? 'today'
          : 'yesterday';

      return {
        id: row.id,
        title: row.title,
        message: row.message,
        fullDetail: row.fullDetail,
        timeLabel: this.formatTimeLabel(created, now),
        categoryLabel: row.categoryLabel,
        section,
        categoryType: row.categoryType,
        isUnread,
        relatedReportId: row.relatedReportId,
        createdAt: row.createdAt,
      };
    });

    const unreadCount = mapped.filter((item) => item.isUnread).length;
    const filtered = onlyUnread ? mapped.filter((item) => item.isUnread) : mapped;

    return {
      unreadCount,
      notifications: filtered,
    };
  }

  async markAsRead(notificationId: string, userId: string) {
    const [notif] = await this.db
      .select()
      .from(notifications)
      .where(eq(notifications.id, notificationId));

    if (!notif) {
      throw new NotFoundException('Notifikasi tidak ditemukan.');
    }

    if (notif.userId === userId) {
      await this.db
        .update(notifications)
        .set({ isUnread: false })
        .where(eq(notifications.id, notificationId));
    } else if (notif.userId === null) {
      await this.db
        .insert(notificationReads)
        .values({ notificationId, userId })
        .onConflictDoNothing();
    }

    return { id: notificationId, isUnread: false };
  }

  async markAllAsRead(userId: string) {
    await this.db
      .update(notifications)
      .set({ isUnread: false })
      .where(eq(notifications.userId, userId));

    const broadcasts = await this.db
      .select({ id: notifications.id })
      .from(notifications)
      .where(isNull(notifications.userId));

    for (const item of broadcasts) {
      await this.db
        .insert(notificationReads)
        .values({ notificationId: item.id, userId })
        .onConflictDoNothing();
    }

    return { success: true };
  }

  private formatJakartaDateKey(date: Date): string {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Jakarta',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(date);
  }

  private formatTimeLabel(date: Date, now: Date): string {
    const diffMs = now.getTime() - date.getTime();
    const diffMinutes = Math.floor(diffMs / 60000);

    if (diffMinutes < 1) return 'Baru saja';
    if (diffMinutes < 60) return `${diffMinutes} menit lalu`;

    if (
      this.formatJakartaDateKey(date) === this.formatJakartaDateKey(now)
    ) {
      const time = new Intl.DateTimeFormat('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
        timeZone: 'Asia/Jakarta',
      })
        .format(date)
        .replace('.', ':');
      return `${time} WIB`;
    }

    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      timeZone: 'Asia/Jakarta',
    }).format(date);
  }
}
