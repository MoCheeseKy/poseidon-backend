import {
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { and, asc, eq, inArray } from 'drizzle-orm';
import { DRIZZLE_DB, type DrizzleDb } from '../../database/database.module.js';
import {
  parkingLocations,
  userFavoriteParkings,
} from '../../database/schema/parkings.schema.js';
import {
  userNotificationPreferences,
  users,
  userVehicles,
} from '../../database/schema/users.schema.js';
import type {
  CreateVehicleDto,
  UpdateNotificationPrefsDto,
  UpdateProfileDto,
  UpdateVehicleDto,
} from './dto/profile.dto.js';

@Injectable()
export class ProfileService {
  constructor(@Inject(DRIZZLE_DB) private readonly db: DrizzleDb) {}

  async getFullProfile(userId: string) {
    const [user] = await this.db
      .select()
      .from(users)
      .where(eq(users.id, userId));

    if (!user) {
      throw new NotFoundException('Profil pengguna tidak ditemukan.');
    }

    const [vehicles, favorites, prefsRows] = await Promise.all([
      this.db
        .select()
        .from(userVehicles)
        .where(eq(userVehicles.userId, userId))
        .orderBy(asc(userVehicles.createdAt)),
      this.db
        .select()
        .from(userFavoriteParkings)
        .where(eq(userFavoriteParkings.userId, userId))
        .orderBy(asc(userFavoriteParkings.createdAt)),
      this.db
        .select()
        .from(userNotificationPreferences)
        .where(eq(userNotificationPreferences.userId, userId)),
    ]);

    const prefs = prefsRows[0] ?? {
      reportStatusUpdates: true,
      parkingFullAlerts: true,
      sensorOfflineAlerts: true,
      campusTrafficInfo: true,
      quietHoursEnabled: false,
    };

    return {
      profile: {
        id: user.id,
        fullName: user.fullName,
        nim: user.nim ?? '',
        faculty: user.faculty,
        studyProgram: user.studyProgram,
        email: user.email,
        phoneNumber: user.phoneNumber,
        isSsoVerified: user.isSsoVerified,
      },
      vehicles,
      favoriteParkingIds: favorites.map((f) => f.parkingLocationId),
      notificationPreferences: {
        reportStatusUpdates: prefs.reportStatusUpdates,
        parkingFullAlerts: prefs.parkingFullAlerts,
        sensorOfflineAlerts: prefs.sensorOfflineAlerts,
        campusTrafficInfo: prefs.campusTrafficInfo,
        quietHoursEnabled: prefs.quietHoursEnabled,
      },
    };
  }

  async updateProfile(userId: string, dto: UpdateProfileDto) {
    const [updated] = await this.db
      .update(users)
      .set({
        fullName: dto.fullName,
        ...(dto.nim !== undefined ? { nim: dto.nim || null } : {}),
        ...(dto.faculty !== undefined ? { faculty: dto.faculty } : {}),
        ...(dto.studyProgram !== undefined
          ? { studyProgram: dto.studyProgram }
          : {}),
        ...(dto.phoneNumber !== undefined
          ? { phoneNumber: dto.phoneNumber }
          : {}),
        updatedAt: new Date(),
      })
      .where(eq(users.id, userId))
      .returning();

    if (!updated) {
      throw new NotFoundException('Profil pengguna tidak ditemukan.');
    }

    return {
      id: updated.id,
      fullName: updated.fullName,
      nim: updated.nim ?? '',
      faculty: updated.faculty,
      studyProgram: updated.studyProgram,
      email: updated.email,
      phoneNumber: updated.phoneNumber,
      isSsoVerified: updated.isSsoVerified,
    };
  }

  async listVehicles(userId: string) {
    return this.db
      .select()
      .from(userVehicles)
      .where(eq(userVehicles.userId, userId))
      .orderBy(asc(userVehicles.createdAt));
  }

  async addVehicle(userId: string, dto: CreateVehicleDto) {
    return this.db.transaction(async (tx) => {
      const existing = await tx
        .select({ id: userVehicles.id })
        .from(userVehicles)
        .where(eq(userVehicles.userId, userId));

      const shouldBePrimary = dto.setAsPrimary || existing.length === 0;

      if (shouldBePrimary && existing.length > 0) {
        await tx
          .update(userVehicles)
          .set({ isPrimary: false })
          .where(eq(userVehicles.userId, userId));
      }

      const [created] = await tx
        .insert(userVehicles)
        .values({
          userId,
          name: dto.name,
          plateNumber: dto.plateNumber.toUpperCase(),
          vehicleType: dto.vehicleType,
          colorLabel: dto.colorLabel || 'Hitam',
          isPrimary: shouldBePrimary,
        })
        .returning();

      return created;
    });
  }

  async updateVehicle(
    userId: string,
    vehicleId: string,
    dto: UpdateVehicleDto,
  ) {
    return this.db.transaction(async (tx) => {
      const [target] = await tx
        .select()
        .from(userVehicles)
        .where(
          and(eq(userVehicles.id, vehicleId), eq(userVehicles.userId, userId)),
        );

      if (!target) {
        throw new NotFoundException('Kendaraan tidak ditemukan.');
      }

      if (dto.setAsPrimary === true) {
        await tx
          .update(userVehicles)
          .set({ isPrimary: false })
          .where(eq(userVehicles.userId, userId));
      }

      const [updated] = await tx
        .update(userVehicles)
        .set({
          ...(dto.name !== undefined ? { name: dto.name } : {}),
          ...(dto.plateNumber !== undefined
            ? { plateNumber: dto.plateNumber.toUpperCase() }
            : {}),
          ...(dto.vehicleType !== undefined
            ? { vehicleType: dto.vehicleType }
            : {}),
          ...(dto.colorLabel !== undefined
            ? { colorLabel: dto.colorLabel || 'Hitam' }
            : {}),
          ...(dto.setAsPrimary !== undefined
            ? { isPrimary: dto.setAsPrimary }
            : {}),
        })
        .where(
          and(eq(userVehicles.id, vehicleId), eq(userVehicles.userId, userId)),
        )
        .returning();

      return updated;
    });
  }

  async setPrimaryVehicle(userId: string, vehicleId: string) {
    return this.db.transaction(async (tx) => {
      const [target] = await tx
        .select()
        .from(userVehicles)
        .where(
          and(eq(userVehicles.id, vehicleId), eq(userVehicles.userId, userId)),
        );

      if (!target) {
        throw new NotFoundException('Kendaraan tidak ditemukan.');
      }

      await tx
        .update(userVehicles)
        .set({ isPrimary: false })
        .where(eq(userVehicles.userId, userId));

      const [updated] = await tx
        .update(userVehicles)
        .set({ isPrimary: true })
        .where(eq(userVehicles.id, vehicleId))
        .returning();

      return updated;
    });
  }

  async removeVehicle(userId: string, vehicleId: string) {
    return this.db.transaction(async (tx) => {
      const [deleted] = await tx
        .delete(userVehicles)
        .where(
          and(eq(userVehicles.id, vehicleId), eq(userVehicles.userId, userId)),
        )
        .returning();

      if (!deleted) {
        throw new NotFoundException('Kendaraan tidak ditemukan.');
      }

      const remaining = await tx
        .select()
        .from(userVehicles)
        .where(eq(userVehicles.userId, userId))
        .orderBy(asc(userVehicles.createdAt));

      if (remaining.length > 0 && !remaining.some((v) => v.isPrimary)) {
        await tx
          .update(userVehicles)
          .set({ isPrimary: true })
          .where(eq(userVehicles.id, remaining[0].id));
      }

      return { deletedId: deleted.id };
    });
  }

  async getFavoriteParkings(userId: string) {
    const favs = await this.db
      .select()
      .from(userFavoriteParkings)
      .where(eq(userFavoriteParkings.userId, userId));

    if (favs.length === 0) return [];

    const ids = favs.map((f) => f.parkingLocationId);
    const locations = await this.db
      .select()
      .from(parkingLocations)
      .where(inArray(parkingLocations.id, ids));

    return locations.map((loc) => ({ ...loc, isFavorite: true }));
  }

  async toggleFavoriteParking(userId: string, parkingLocationId: string) {
    const [location] = await this.db
      .select({ id: parkingLocations.id })
      .from(parkingLocations)
      .where(eq(parkingLocations.id, parkingLocationId));

    if (!location) {
      throw new NotFoundException('Lokasi parkir tidak ditemukan.');
    }

    const [existing] = await this.db
      .select()
      .from(userFavoriteParkings)
      .where(
        and(
          eq(userFavoriteParkings.userId, userId),
          eq(userFavoriteParkings.parkingLocationId, parkingLocationId),
        ),
      );

    let isFavorite: boolean;
    if (existing) {
      await this.db
        .delete(userFavoriteParkings)
        .where(eq(userFavoriteParkings.id, existing.id));
      isFavorite = false;
    } else {
      await this.db.insert(userFavoriteParkings).values({
        userId,
        parkingLocationId,
      });
      isFavorite = true;
    }

    const allFavs = await this.db
      .select({ parkingLocationId: userFavoriteParkings.parkingLocationId })
      .from(userFavoriteParkings)
      .where(eq(userFavoriteParkings.userId, userId));

    return {
      parkingLocationId,
      isFavorite,
      favoriteParkingIds: allFavs.map((f) => f.parkingLocationId),
    };
  }

  async updateNotificationPreferences(
    userId: string,
    dto: UpdateNotificationPrefsDto,
  ) {
    const [existing] = await this.db
      .select()
      .from(userNotificationPreferences)
      .where(eq(userNotificationPreferences.userId, userId));

    if (!existing) {
      const [created] = await this.db
        .insert(userNotificationPreferences)
        .values({
          userId,
          reportStatusUpdates: dto.reportStatusUpdates ?? true,
          parkingFullAlerts: dto.parkingFullAlerts ?? true,
          sensorOfflineAlerts: dto.sensorOfflineAlerts ?? true,
          campusTrafficInfo: dto.campusTrafficInfo ?? true,
          quietHoursEnabled: dto.quietHoursEnabled ?? false,
        })
        .returning();
      return created;
    }

    const [updated] = await this.db
      .update(userNotificationPreferences)
      .set({
        ...(dto.reportStatusUpdates !== undefined
          ? { reportStatusUpdates: dto.reportStatusUpdates }
          : {}),
        ...(dto.parkingFullAlerts !== undefined
          ? { parkingFullAlerts: dto.parkingFullAlerts }
          : {}),
        ...(dto.sensorOfflineAlerts !== undefined
          ? { sensorOfflineAlerts: dto.sensorOfflineAlerts }
          : {}),
        ...(dto.campusTrafficInfo !== undefined
          ? { campusTrafficInfo: dto.campusTrafficInfo }
          : {}),
        ...(dto.quietHoursEnabled !== undefined
          ? { quietHoursEnabled: dto.quietHoursEnabled }
          : {}),
        updatedAt: new Date(),
      })
      .where(eq(userNotificationPreferences.userId, userId))
      .returning();

    return updated;
  }
}
