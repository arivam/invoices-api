import { describe, it, expect, beforeEach, beforeAll } from 'vitest';
import request from 'supertest';

process.env.REPOSITORY_TYPE = 'map';

import app from './app';
import { initRepository, getRepository } from './repositories';

describe('Invoices API', () => {
  beforeAll(async () => {
    await initRepository();
  });

  beforeEach(async () => {
    await getRepository().clear();
  });

  describe('POST /api/invoices', () => {
    it('should create a new invoice', async () => {
      const res = await request(app)
        .post('/api/invoices')
        .send({ nit: '123456789', base: 1000.00, iva: 210.00 });

      expect(res.status).toBe(201);
      expect(res.body).toHaveProperty('id');
      expect(res.body.nit).toBe('123456789');
      expect(res.body.base).toBe(1000.00);
      expect(res.body.iva).toBe(210.00);
      expect(res.body.total).toBe(1210.00);
      expect(res.body.status).toBe('draft');
      expect(res.body.factura).toBeNull();
    });

    it('should return 400 if nit is missing', async () => {
      const res = await request(app)
        .post('/api/invoices')
        .send({ base: 1000.00, iva: 210.00 });

      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty('error');
    });

    it('should return 400 if base is missing', async () => {
      const res = await request(app)
        .post('/api/invoices')
        .send({ nit: '123456789', iva: 210.00 });

      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty('error');
    });

    it('should return 400 if iva is missing', async () => {
      const res = await request(app)
        .post('/api/invoices')
        .send({ nit: '123456789', base: 1000.00 });

      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty('error');
    });
  });

  describe('GET /api/invoices', () => {
    it('should return a list of invoices', async () => {
      await request(app).post('/api/invoices').send({ nit: '111', base: 100, iva: 21 });

      const res = await request(app).get('/api/invoices');

      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty('facturas');
      expect(res.body).toHaveProperty('total');
      expect(Array.isArray(res.body.facturas)).toBe(true);
      expect(res.body.facturas.length).toBe(1);
    });

    it('should filter invoices by status draft', async () => {
      await request(app).post('/api/invoices').send({ nit: '111', base: 100, iva: 21 });
      await request(app).post('/api/invoices').send({ nit: '222', base: 200, iva: 42 });
      await request(app).post('/api/invoices').send({ nit: '333', base: 300, iva: 63 });

      const res = await request(app).get('/api/invoices?status=draft');

      expect(res.status).toBe(200);
      expect(res.body.facturas.length).toBe(3);
      res.body.facturas.forEach((inv: any) => {
        expect(inv.status).toBe('draft');
      });
    });

    it('should filter invoices by status final after confirming some', async () => {
      const inv1 = await request(app).post('/api/invoices').send({ nit: '111', base: 100, iva: 21 });
      const inv2 = await request(app).post('/api/invoices').send({ nit: '222', base: 200, iva: 42 });
      await request(app).post('/api/invoices').send({ nit: '333', base: 300, iva: 63 });

      await request(app).patch(`/api/invoices/${inv1.body.id}/confirm`);
      await request(app).patch(`/api/invoices/${inv2.body.id}/confirm`);

      const resFinal = await request(app).get('/api/invoices?status=final');
      expect(resFinal.status).toBe(200);
      expect(resFinal.body.facturas.length).toBe(2);
      resFinal.body.facturas.forEach((inv: any) => {
        expect(inv.status).toBe('final');
      });

      const resDraft = await request(app).get('/api/invoices?status=draft');
      expect(resDraft.status).toBe(200);
      expect(resDraft.body.facturas.length).toBe(1);
      expect(resDraft.body.facturas[0].status).toBe('draft');
    });
  });

  describe('GET /api/invoices/:id', () => {
    it('should return an invoice by id', async () => {
      const created = await request(app)
        .post('/api/invoices')
        .send({ nit: '123456789', base: 1000.00, iva: 210.00 });

      const res = await request(app).get(`/api/invoices/${created.body.id}`);

      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty('id', created.body.id);
      expect(res.body).toHaveProperty('nit');
      expect(res.body).toHaveProperty('base');
      expect(res.body).toHaveProperty('iva');
      expect(res.body).toHaveProperty('total');
      expect(res.body).toHaveProperty('status');
    });

    it('should return 404 if invoice not found', async () => {
      const res = await request(app).get('/api/invoices/999');

      expect(res.status).toBe(404);
      expect(res.body).toHaveProperty('error');
    });
  });

  describe('DELETE /api/invoices/:id', () => {
    it('should delete a draft invoice', async () => {
      const created = await request(app)
        .post('/api/invoices')
        .send({ nit: '123456789', base: 1000.00, iva: 210.00 });

      const res = await request(app).delete(`/api/invoices/${created.body.id}`);

      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty('message');
    });

    it('should return 400 if invoice is final', async () => {
      const created = await request(app)
        .post('/api/invoices')
        .send({ nit: '123456789', base: 1000.00, iva: 210.00 });

      await request(app).patch(`/api/invoices/${created.body.id}/confirm`);

      const res = await request(app).delete(`/api/invoices/${created.body.id}`);

      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty('error');
    });

    it('should return 404 if invoice not found', async () => {
      const res = await request(app).delete('/api/invoices/999');

      expect(res.status).toBe(404);
      expect(res.body).toHaveProperty('error');
    });
  });

  describe('PATCH /api/invoices/:id/confirm', () => {
    it('should confirm a draft invoice', async () => {
      const created = await request(app)
        .post('/api/invoices')
        .send({ nit: '123456789', base: 1000.00, iva: 210.00 });

      const res = await request(app).patch(`/api/invoices/${created.body.id}/confirm`);

      expect(res.status).toBe(200);
      expect(res.body.status).toBe('final');
      expect(res.body.factura).toMatch(/^BT\d{3}$/);
    });

    it('should return 400 if invoice is already final', async () => {
      const created = await request(app)
        .post('/api/invoices')
        .send({ nit: '123456789', base: 1000.00, iva: 210.00 });

      await request(app).patch(`/api/invoices/${created.body.id}/confirm`);

      const res = await request(app).patch(`/api/invoices/${created.body.id}/confirm`);

      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty('error');
    });
  });
});
