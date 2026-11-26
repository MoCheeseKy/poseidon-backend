import {
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { desc, eq } from 'drizzle-orm';
import { DRIZZLE_DB, type DrizzleDb } from '../../database/database.module.js';
import { notifications } from '../../database/schema/notifications.schema.js';
import { parkingLocations } from '../../database/schema/parkings.schema.js';
import { parkingReports } from '../../database/schema/reports.schema.js';
import { StorageService } from '../storage/storage.service.js';
import type {
  CreateReportDto,
  UpdateReportStatusDto,
} from './dto/reports.dto.js';

@Injectable()
export class ReportsService {
  constructor(
    @Inject(DRIZZLE_DB) private readonly db: DrizzleDb,
    private readonly storageService: StorageService,
  ) {}

  async findAll(userId?: string, mineOnly = false) {
    const rows =
      mineOnly && userId
        ? await this.db
            .select()
            .from(parkingReports)
            .where(eq(parkingReports.reporterId, userId))
            .orderBy(desc(parkingReports.createdAt))
        : await this.db
            .select()
            .from(parkingReports)
            .orderBy(desc(parkingReports.createdAt));

    return rows.map((row) => this.serializeReport(row));
  }

  async findById(id: string) {
    const [report] = await this.db
      .select()
      .from(parkingReports)
      .where(eq(parkingReports.id, id));

    if (!report) {
      throw new NotFoundException('Laporan tidak ditemukan.');
    }

    return this.serializeReport(report);
  }

  async create(
    userId: string,
    dto: CreateReportDto,
    photoFile?: Express.Multer.File,
  ) {
    let imageUrl = dto.imageUrl ?? null;
    let attachmentFileName = dto.attachmentFileName ?? null;
    let attachmentBadge =
      dto.attachmentBadge ??
      (imageUrl ? '1 Lampiran (JPG)' : 'Tanpa Lampiran');

    if (photoFile) {
      const uploaded = await this.storageService.uploadReportImage(photoFile);
      imageUrl = uploaded.url;
      attachmentFileName = uploaded.fileName;
      attachmentBadge = uploaded.badgeLabel;
    }

    let resolvedParkingId: string | null = dto.parkingLocationId ?? null;
    if (resolvedParkingId) {
      const [loc] = await this.db
        .select({ id: parkingLocations.id })
        .from(parkingLocations)
        .where(eq(parkingLocations.id, resolvedParkingId));
      if (!loc) {
        resolvedParkingId = null;
      }
    } else {
      const [matchedByName] = await this.db
        .select({ id: parkingLocations.id })
        .from(parkingLocations)
        .where(eq(parkingLocations.name, dto.locationName));
      resolvedParkingId = matchedByName?.id ?? null;
    }

    const title =
      dto.title && dto.title.length > 0
        ? dto.title
        : dto.category === 'Parkir menghalangi akses'
          ? 'Parkir Menghalangi Akses Keluar Parkiran'
          : dto.category;

    const description =
      dto.description && dto.description.length > 0
        ? dto.description
        : 'Laporkan anomali yang ditemukan di sekitar area parkir untuk ditindaklanjuti.';

    const reportNumber = this.generateReportNumber();

    const [created] = await this.db
      .insert(parkingReports)
      .values({
        reportNumber,
        reporterId: userId,
        parkingLocationId: resolvedParkingId,
        locationName: dto.locationName,
        specificLocation: dto.specificLocation || null,
        category: dto.category,
        title,
        description,
        status: 'sedangDitinjau',
        imageUrl,
        attachmentFileName,
        attachmentBadge,
        notes: 'Laporan telah diteruskan ke petugas patroli lapangan.',
      })
      .returning();

    await this.db.insert(notifications).values({
      userId,
      title: 'Laporan Sedang Ditinjau Petugas',
      message: `Laporan ${created.reportNumber} di ${dto.locationName} telah diterima dan diteruskan ke petugas.`,
      fullDetail: `Laporan Anda (${created.reportNumber}) kategori "${dto.category}" di ${dto.locationName} sedang dalam antrean peninjauan petugas keamanan kampus.`,
      categoryLabel: 'Laporan Parkir',
      categoryType: 'parkingReportPending',
      isUnread: true,
      relatedReportId: created.id,
    });

    return this.serializeReport(created);
  }

  async updateStatus(id: string, dto: UpdateReportStatusDto) {
    const [existing] = await this.db
      .select()
      .from(parkingReports)
      .where(eq(parkingReports.id, id));

    if (!existing) {
      throw new NotFoundException('Laporan tidak ditemukan.');
    }

    const [updated] = await this.db
      .update(parkingReports)
      .set({
        status: dto.status,
        ...(dto.notes !== undefined ? { notes: dto.notes } : {}),
        updatedAt: new Date(),
      })
      .where(eq(parkingReports.id, id))
      .returning();

    if (updated.reporterId && dto.status === 'selesai') {
      await this.db.insert(notifications).values({
        userId: updated.reporterId,
        title: 'Laporan Selesai Ditangani',
        message: `Laporan ${updated.reportNumber} di ${updated.locationName ?? 'area parkir'} telah selesai ditindaklanjuti.`,
        fullDetail:
          updated.notes ||
          `Laporan ketertiban parkir Anda (${updated.reportNumber}) telah selesai ditangani oleh petugas keamanan kampus.`,
        categoryLabel: 'Laporan Parkir',
        categoryType: 'parkingReportResolved',
        isUnread: true,
        relatedReportId: updated.id,
      });
    }

    return this.serializeReport(updated);
  }

  async remove(id: string, userId: string, role: string) {
    const [existing] = await this.db
      .select()
      .from(parkingReports)
      .where(eq(parkingReports.id, id));

    if (!existing) {
      throw new NotFoundException('Laporan tidak ditemukan.');
    }

    if (
      existing.reporterId &&
      existing.reporterId !== userId &&
      role !== 'admin' &&
      role !== 'security'
    ) {
      throw new ForbiddenException(
        'Anda tidak memiliki akses untuk membatalkan laporan ini.',
      );
    }

    await this.db.delete(parkingReports).where(eq(parkingReports.id, id));

    return {
      deletedId: id,
      reportNumber: existing.reportNumber,
      message: 'Laporan telah berhasil dibatalkan.',
    };
  }

  private generateReportNumber(): string {
    const now = new Date();
    const dd = String(now.getDate()).padStart(2, '0');
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    const yy = String(now.getFullYear()).slice(-2);
    const seq = String(Date.now()).slice(-5);
    return `#R-${seq}-${dd}${mm}${yy}`;
  }

  private serializeReport(row: typeof parkingReports.$inferSelect) {
    const created = new Date(row.createdAt);
    const reportDate = new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      timeZone: 'Asia/Jakarta',
    }).format(created);
    const timeStr = new Intl.DateTimeFormat('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
      timeZone: 'Asia/Jakarta',
    })
      .format(created)
      .replace('.', ':');
    const reportTime = `${timeStr} WIB`;

    return {
      id: row.id,
      reportNumber: row.reportNumber,
      reporterId: row.reporterId,
      parkingLocationId: row.parkingLocationId,
      title: row.title,
      description: row.description,
      status: row.status,
      timestamp: `${reportDate}, ${reportTime}`,
      reportDate,
      reportTime,
      locationName: row.locationName,
      specificLocation: row.specificLocation,
      category: row.category,
      imageAttachment: row.imageUrl,
      imageUrl: row.imageUrl,
      attachmentFileName: row.attachmentFileName,
      attachmentBadge: row.attachmentBadge,
      notes: row.notes,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    };
  }
}
