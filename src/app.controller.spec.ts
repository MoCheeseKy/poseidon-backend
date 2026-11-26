import { Test, TestingModule } from '@nestjs/testing';
import { vi } from 'vitest';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { DRIZZLE_DB } from './database/database.module.js';

describe('AppController', () => {
  let appController: AppController;

  beforeEach(async () => {
    const mockDb = {
      execute: vi.fn().mockResolvedValue([{ '?column?': 1 }]),
    };

    const app: TestingModule = await Test.createTestingModule({
      controllers: [AppController],
      providers: [
        AppService,
        {
          provide: DRIZZLE_DB,
          useValue: mockDb,
        },
      ],
    }).compile();

    appController = app.get<AppController>(AppController);
  });

  describe('root', () => {
    it('should return service status string', () => {
      expect(appController.getHello()).toBe(
        'Poseidon Tel-U Park API is running',
      );
    });

    it('should report neondb-connected health', async () => {
      const health = await appController.getHealth();
      expect(health.status).toBe('ok');
      expect(health.database).toBe('neondb-connected');
    });
  });
});
