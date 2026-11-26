import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { asc, eq } from 'drizzle-orm';
import {
  calculateStraightLineDistanceMeters,
  formatStraightLineDistance,
  isValidCoordinate,
} from '../../common/utils/haversine.util.js';
import { DRIZZLE_DB, type DrizzleDb } from '../../database/database.module.js';
import { parkingOccupancyLogs } from '../../database/schema/analytics.schema.js';
import { buildings } from '../../database/schema/buildings.schema.js';
import {
  parkingLocations,
  userFavoriteParkings,
} from '../../database/schema/parkings.schema.js';
import type {
  RecommendParkingsQueryDto,
  UpdateOccupancyDto,
} from './dto/parkings.dto.js';

@Injectable()
export class ParkingsService {
  constructor(@Inject(DRIZZLE_DB) private readonly db: DrizzleDb) {}

  async findAll(vehicleType?: 'motor' | 'mobil', userId?: string) {
    const query = vehicleType
      ? this.db
          .select()
          .from(parkingLocations)
          .where(eq(parkingLocations.vehicleType, vehicleType))
          .orderBy(asc(parkingLocations.name))
      : this.db
          .select()
          .from(parkingLocations)
          .orderBy(asc(parkingLocations.name));

    const [rows, favoriteIds] = await Promise.all([
      query,
      this.getFavoriteIdSet(userId),
    ]);

    return rows.map((loc) => ({
      ...loc,
      isFavorite: favoriteIds.has(loc.id),
      availabilityRatio:
        loc.totalSlots > 0
          ? Math.min(1, Math.max(0, loc.availableSlots / loc.totalSlots))
          : 0,
    }));
  }

  async findById(id: string, userId?: string) {
    const [loc] = await this.db
      .select()
      .from(parkingLocations)
      .where(eq(parkingLocations.id, id));

    if (!loc) {
      throw new NotFoundException(`Lokasi parkir '${id}' tidak ditemukan.`);
    }

    const [allBuildings, favoriteIds] = await Promise.all([
      this.db.select().from(buildings),
      this.getFavoriteIdSet(userId),
    ]);

    const nearestBuildings = this.calculateNearestBuildings(loc, allBuildings, 3);

    return {
      ...loc,
      isFavorite: favoriteIds.has(loc.id),
      availabilityRatio:
        loc.totalSlots > 0
          ? Math.min(1, Math.max(0, loc.availableSlots / loc.totalSlots))
          : 0,
      nearestBuildings,
    };
  }

  async recommend(dto: RecommendParkingsQueryDto, userId?: string) {
    const { buildingId, vehicleType, maxAlternatives } = dto;

    if (!buildingId) {
      return {
        destination: null,
        vehicleType,
        hasRecommendation: false,
        bestRecommendation: null,
        alternatives: [],
        emptyReason: 'noDestinationSelected',
      };
    }

    const [destination] = await this.db
      .select()
      .from(buildings)
      .where(eq(buildings.id, buildingId.trim().toLowerCase()));

    if (!destination) {
      throw new NotFoundException(`Gedung tujuan '${buildingId}' tidak ditemukan.`);
    }

    if (
      !isValidCoordinate(
        destination.entranceLatitude,
        destination.entranceLongitude,
      )
    ) {
      return {
        destination,
        vehicleType,
        hasRecommendation: false,
        bestRecommendation: null,
        alternatives: [],
        emptyReason: 'invalidDestinationCoordinates',
      };
    }

    const [allLocations, favoriteIds] = await Promise.all([
      this.db.select().from(parkingLocations),
      this.getFavoriteIdSet(userId),
    ]);

    if (allLocations.length === 0) {
      return {
        destination,
        vehicleType,
        hasRecommendation: false,
        bestRecommendation: null,
        alternatives: [],
        emptyReason: 'emptyParkingList',
      };
    }

    const vehicleCompatible = allLocations.filter(
      (loc) => loc.vehicleType === vehicleType,
    );

    if (vehicleCompatible.length === 0) {
      return {
        destination,
        vehicleType,
        hasRecommendation: false,
        bestRecommendation: null,
        alternatives: [],
        emptyReason: 'noCompatibleVehicleParking',
      };
    }

    const eligible = vehicleCompatible
      .filter(
        (loc) =>
          loc.availableSlots > 0 &&
          loc.status !== 'full' &&
          loc.status !== 'offline' &&
          isValidCoordinate(loc.latitude, loc.longitude),
      )
      .map((loc) => {
        const distanceMeters = calculateStraightLineDistanceMeters(
          loc.latitude,
          loc.longitude,
          destination.entranceLatitude,
          destination.entranceLongitude,
        );
        return {
          parkingLocation: {
            ...loc,
            isFavorite: favoriteIds.has(loc.id),
            availabilityRatio:
              loc.totalSlots > 0
                ? Math.min(1, Math.max(0, loc.availableSlots / loc.totalSlots))
                : 0,
          },
          straightLineDistanceMeters: distanceMeters,
          roundedStraightLineMeters: Math.round(distanceMeters),
          formattedStraightLineDistance:
            formatStraightLineDistance(distanceMeters),
        };
      })
      .filter((entry) => Number.isFinite(entry.straightLineDistanceMeters));

    if (eligible.length === 0) {
      return {
        destination,
        vehicleType,
        hasRecommendation: false,
        bestRecommendation: null,
        alternatives: [],
        emptyReason: 'allCompatibleParkingUnavailable',
      };
    }

    eligible.sort((a, b) => {
      const distCmp =
        a.straightLineDistanceMeters - b.straightLineDistanceMeters;
      if (distCmp !== 0) return distCmp;

      const slotCmp =
        b.parkingLocation.availableSlots - a.parkingLocation.availableSlots;
      if (slotCmp !== 0) return slotCmp;

      return a.parkingLocation.id.localeCompare(b.parkingLocation.id);
    });

    const bestRecommendation = eligible[0];
    const alternatives =
      maxAlternatives <= 0 ? [] : eligible.slice(1, 1 + maxAlternatives);

    return {
      destination,
      vehicleType,
      hasRecommendation: true,
      bestRecommendation,
      alternatives,
      emptyReason: 'none',
    };
  }

  async updateOccupancy(id: string, dto: UpdateOccupancyDto) {
    const [existing] = await this.db
      .select()
      .from(parkingLocations)
      .where(eq(parkingLocations.id, id));

    if (!existing) {
      throw new NotFoundException(`Lokasi parkir '${id}' tidak ditemukan.`);
    }

    const totalSlots =
      existing.totalSlots > 0
        ? existing.totalSlots
        : dto.availableSlots + dto.occupiedSlots;

    let derivedStatus = dto.status;
    if (!derivedStatus) {
      if (dto.availableSlots <= 0) {
        derivedStatus = 'full';
      } else if (totalSlots > 0 && dto.availableSlots / totalSlots <= 0.15) {
        derivedStatus = 'warning';
      } else {
        derivedStatus = 'available';
      }
    }

    const now = new Date();
    const [updated] = await this.db
      .update(parkingLocations)
      .set({
        availableSlots: dto.availableSlots,
        occupiedSlots: dto.occupiedSlots,
        status: derivedStatus,
        customStatusText:
          dto.customStatusText !== undefined
            ? dto.customStatusText
            : derivedStatus === 'full'
              ? 'Penuh'
              : null,
        lastSensorUpdateAt: now,
        updatedAt: now,
      })
      .where(eq(parkingLocations.id, id))
      .returning();

    await this.db.insert(parkingOccupancyLogs).values({
      parkingLocationId: updated.id,
      vehicleType: updated.vehicleType,
      occupiedSlots: updated.occupiedSlots,
      totalSlots: updated.totalSlots,
      occupancyRatio:
        updated.totalSlots > 0 ? updated.occupiedSlots / updated.totalSlots : 0,
      recordedAt: now,
    });

    return updated;
  }

  private calculateNearestBuildings(
    location: typeof parkingLocations.$inferSelect,
    allBuildings: (typeof buildings.$inferSelect)[],
    limit = 3,
  ) {
    if (
      !isValidCoordinate(location.latitude, location.longitude) ||
      allBuildings.length === 0 ||
      limit <= 0
    ) {
      return [];
    }

    return allBuildings
      .filter((b) => isValidCoordinate(b.entranceLatitude, b.entranceLongitude))
      .map((b) => ({
        buildingId: b.id,
        buildingName: b.name,
        distanceMeters: Math.round(
          calculateStraightLineDistanceMeters(
            location.latitude,
            location.longitude,
            b.entranceLatitude,
            b.entranceLongitude,
          ),
        ),
        isStraightLineEstimate: true,
      }))
      .filter((item) => Number.isFinite(item.distanceMeters))
      .sort((a, b) => a.distanceMeters - b.distanceMeters)
      .slice(0, limit);
  }

  private async getFavoriteIdSet(userId?: string): Promise<Set<string>> {
    if (!userId) return new Set();
    const favs = await this.db
      .select({ parkingLocationId: userFavoriteParkings.parkingLocationId })
      .from(userFavoriteParkings)
      .where(eq(userFavoriteParkings.userId, userId));
    return new Set(favs.map((f) => f.parkingLocationId));
  }
}
