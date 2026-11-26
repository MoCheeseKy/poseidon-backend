import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';

describe('Poseidon Backend API (e2e)', () => {
  let app: INestApplication<App>;
  let accessToken: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api');
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /api/health returns NeonDB ok status', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/health')
      .expect(200);

    expect(res.body.status).toBe('ok');
    expect(res.body.database).toBe('neondb-connected');
  });

  it('GET /api/buildings?q=tult returns Gedung TULT first', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/buildings?q=tult')
      .expect(200);

    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBeGreaterThan(0);
    expect(res.body[0].id).toBe('tult');
  });

  it('GET /api/parkings?vehicleType=motor returns 9 motor parkings', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/parkings?vehicleType=motor')
      .expect(200);

    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBe(9);
  });

  it('GET /api/parkings/recommendations?buildingId=tult&vehicleType=motor returns recommendation', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/parkings/recommendations?buildingId=tult&vehicleType=motor')
      .expect(200);

    expect(res.body.hasRecommendation).toBe(true);
    expect(res.body.bestRecommendation.parkingLocation.id).toBe('tult_motor');
    expect(res.body.alternatives.length).toBeGreaterThan(0);
  });

  it('GET /api/analytics/activity returns analytics for motor 7 days', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/analytics/activity?vehicleType=motor&timeRange=days7')
      .expect(200);

    expect(res.body.avgOccupancy).toBe(73);
    expect(res.body.bars.length).toBe(6);
    expect(res.body.busySlots.length).toBe(3);
  });

  it('POST /api/auth/login authenticates demo student and fetches profile', async () => {
    const loginRes = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({
        email: 'rifkymuhammad@student.telkomuniversity.ac.id',
        password: 'TelkomPark2026!',
      })
      .expect(201);

    expect(loginRes.body.accessToken).toBeDefined();
    accessToken = loginRes.body.accessToken;

    const profileRes = await request(app.getHttpServer())
      .get('/api/profile')
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(200);

    expect(profileRes.body.profile.nim).toBe('103022400003');
    expect(profileRes.body.vehicles.length).toBeGreaterThanOrEqual(2);
    expect(profileRes.body.favoriteParkingIds).toContain('tult_motor');
  });

  it('GET /api/notifications returns seeded notifications with unreadCount', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/notifications')
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(200);

    expect(Array.isArray(res.body.notifications)).toBe(true);
    expect(res.body.notifications.length).toBeGreaterThanOrEqual(4);
  });
});
