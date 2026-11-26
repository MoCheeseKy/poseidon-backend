import { Inject, Injectable } from '@nestjs/common';
import { sql } from 'drizzle-orm';
import { DRIZZLE_DB, type DrizzleDb } from './database/database.module.js';

@Injectable()
export class AppService {
  constructor(@Inject(DRIZZLE_DB) private readonly db: DrizzleDb) {}

  getHello(): string {
    return 'Poseidon Tel-U Park API is running';
  }

  async getHealth() {
    await this.db.execute(sql`SELECT 1`);
    return {
      status: 'ok',
      service: 'poseidon-backend',
      database: 'neondb-connected',
      timestamp: new Date().toISOString(),
    };
  }
}
