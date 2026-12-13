import 'reflect-metadata';
import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import type { AppScope } from '@spl/contracts';
import request from 'supertest';
import { AppModule } from '../src/app.module.js';

describe('API (e2e)', () => {
  let app: INestApplication;

  beforeEach(async () => {
    // Fresh module per test = fresh in-memory seed data.
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication({ logger: false });
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  const http = () => request(app.getHttpServer());

  async function login(userId: string, appScope: AppScope): Promise<string> {
    const res = await http().post('/auth/demo-login').send({ userId, app: appScope }).expect(200);
    return res.body.token as string;
  }

  it('GET /health is public', async () => {
    await http().get('/health').expect(200, { status: 'ok' });
  });

  describe('auth and per-app permissions', () => {
    it('rejects requests without a token', async () => {
      const res = await http().get('/bookings/mine').expect(401);
      expect(res.body.message).toMatch(/sign in/i);
    });

    it('does not let a partner sign in to the customer app', async () => {
      await http()
        .post('/auth/demo-login')
        .send({ userId: 'u-partner-1', app: 'customer-app' })
        .expect(403);
    });

    it('customers only see their own bookings', async () => {
      const token = await login('u-customer-1', 'customer-app');
      const res = await http()
        .get('/bookings/mine')
        .set('Authorization', `Bearer ${token}`)
        .expect(200);
      expect(res.body.length).toBeGreaterThan(0);
      expect(res.body.every((b: { customerId: string }) => b.customerId === 'u-customer-1')).toBe(
        true,
      );
    });

    it('partners only see bookings assigned to them', async () => {
      const token = await login('u-partner-2', 'partner-app');
      const res = await http()
        .get('/bookings/assigned')
        .set('Authorization', `Bearer ${token}`)
        .expect(200);
      const ids = res.body.map((b: { id: string }) => b.id);
      expect(ids).toContain('b-1004');
      expect(ids).not.toContain('b-1001');
      expect(res.body.every((b: { partnerId: string }) => b.partnerId === 'u-partner-2')).toBe(
        true,
      );
    });

    it('admin endpoints need role=admin', async () => {
      const token = await login('u-customer-1', 'customer-portal');
      await http().get('/admin/bookings').set('Authorization', `Bearer ${token}`).expect(403);
    });

    it('admin endpoints allow the admin from the admin portal', async () => {
      const token = await login('u-admin-1', 'admin-portal');
      const res = await http()
        .get('/admin/bookings?status=requested')
        .set('Authorization', `Bearer ${token}`)
        .expect(200);
      expect(res.body.every((b: { status: string }) => b.status === 'requested')).toBe(true);
    });

    it('rejects a tampered token', async () => {
      const token = await login('u-customer-1', 'customer-app');
      await http().get('/bookings/mine').set('Authorization', `Bearer ${token}x`).expect(401);
    });
  });

  describe('booking status transitions', () => {
    it('lets the assigned partner move a booking forward', async () => {
      const token = await login('u-partner-1', 'partner-app');
      const res = await http()
        .patch('/bookings/b-1001/status')
        .set('Authorization', `Bearer ${token}`)
        .send({ status: 'in_progress' })
        .expect(200);
      expect(res.body.status).toBe('in_progress');
    });

    it('blocks going backwards from done', async () => {
      // b-1004 is done and assigned to u-partner-2
      const token = await login('u-partner-2', 'partner-app');
      const res = await http()
        .patch('/bookings/b-1004/status')
        .set('Authorization', `Bearer ${token}`)
        .send({ status: 'in_progress' })
        .expect(409);
      expect(res.body.message).toBe('Cannot change status from "done" to "in_progress"');
    });

    it("does not let a partner update someone else's booking", async () => {
      const token = await login('u-partner-2', 'partner-app');
      await http()
        .patch('/bookings/b-1001/status')
        .set('Authorization', `Bearer ${token}`)
        .send({ status: 'in_progress' })
        .expect(403);
    });

    it('admin assignment moves a requested booking to assigned', async () => {
      const token = await login('u-admin-1', 'admin-portal');
      const res = await http()
        .patch('/admin/bookings/b-1002/assign')
        .set('Authorization', `Bearer ${token}`)
        .send({ partnerId: 'u-partner-2' })
        .expect(200);
      expect(res.body).toMatchObject({ status: 'assigned', partnerId: 'u-partner-2' });
    });
  });

  describe('validation', () => {
    it('returns 400 with a clear message for a bad booking body', async () => {
      const token = await login('u-customer-1', 'customer-app');
      const res = await http()
        .post('/bookings')
        .set('Authorization', `Bearer ${token}`)
        .send({ serviceId: 's-ac-repair', scheduledAt: 'next tuesday' })
        .expect(400);
      expect(res.body.message).toContain('scheduledAt');
      expect(res.body.issues[0].path).toBe('scheduledAt');
    });

    it('creates a booking with a valid body', async () => {
      const token = await login('u-customer-1', 'customer-app');
      const res = await http()
        .post('/bookings')
        .set('Authorization', `Bearer ${token}`)
        .send({ serviceId: 's-ac-repair', scheduledAt: '2027-01-10T09:00:00.000Z' })
        .expect(201);
      expect(res.body).toMatchObject({ status: 'requested', customerId: 'u-customer-1' });
    });

    it('returns 400 for an invalid service price', async () => {
      const token = await login('u-admin-1', 'admin-portal');
      const res = await http()
        .post('/admin/services')
        .set('Authorization', `Bearer ${token}`)
        .send({ name: 'X', description: '', priceCents: -5, active: true })
        .expect(400);
      expect(res.body.message).toContain('Price cannot be negative');
    });
  });
});
