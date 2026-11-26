import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { asc, eq } from 'drizzle-orm';
import { DRIZZLE_DB, type DrizzleDb } from '../../database/database.module.js';
import { buildings } from '../../database/schema/buildings.schema.js';

@Injectable()
export class BuildingsService {
  constructor(@Inject(DRIZZLE_DB) private readonly db: DrizzleDb) {}

  async findAll(query?: string) {
    const allBuildings = await this.db
      .select()
      .from(buildings)
      .orderBy(asc(buildings.createdAt), asc(buildings.name));

    const normalized = (query ?? '').trim().toLowerCase();
    if (!normalized) {
      return allBuildings;
    }

    const exactOrPrefix: typeof allBuildings = [];
    const substringMatch: typeof allBuildings = [];

    for (const building of allBuildings) {
      const codeLower = building.code.toLowerCase();
      const nameLower = building.name.toLowerCase();
      const areaLower = building.area.toLowerCase();

      if (
        codeLower === normalized ||
        codeLower.startsWith(normalized) ||
        nameLower.startsWith(normalized)
      ) {
        exactOrPrefix.push(building);
      } else if (
        nameLower.includes(normalized) ||
        codeLower.includes(normalized) ||
        areaLower.includes(normalized)
      ) {
        substringMatch.push(building);
      }
    }

    return [...exactOrPrefix, ...substringMatch];
  }

  async findById(id: string) {
    const normalized = id.trim().toLowerCase();
    const [building] = await this.db
      .select()
      .from(buildings)
      .where(eq(buildings.id, normalized));

    if (!building) {
      throw new NotFoundException(`Gedung '${id}' tidak ditemukan.`);
    }

    return building;
  }
}
