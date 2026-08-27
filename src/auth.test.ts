import { describe, it, expect } from 'vitest';
import request from 'supertest';
import app from './app';

describe('GET /api/invoices/protected/secret', () => {
  it('should return 401 without token', async () => {
    const res = await request(app).get('/api/invoices/protected/secret');

    expect(res.status).toBe(401);
    expect(res.body).toHaveProperty('error');
  });

  it('should return 401 with invalid token', async () => {
    const res = await request(app)
      .get('/api/invoices/protected/secret')
      .set('Authorization', 'Bearer invalid-token');

    expect(res.status).toBe(401);
    expect(res.body).toHaveProperty('error');
  });

  it('should return 200 with valid token', async () => {
    const res = await request(app)
      .get('/api/invoices/protected/secret')
      .set('Authorization', 'Bearer test-token-123');

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('message');
  });
});
