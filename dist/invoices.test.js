"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const vitest_1 = require("vitest");
const supertest_1 = __importDefault(require("supertest"));
process.env.REPOSITORY_TYPE = 'map';
const app_1 = __importDefault(require("./app"));
const repositories_1 = require("./repositories");
(0, vitest_1.describe)('Invoices API', () => {
    (0, vitest_1.beforeAll)(async () => {
        await (0, repositories_1.initRepository)();
    });
    (0, vitest_1.beforeEach)(async () => {
        await (0, repositories_1.getRepository)().clear();
    });
    (0, vitest_1.describe)('POST /api/invoices', () => {
        (0, vitest_1.it)('should create a new invoice', async () => {
            const res = await (0, supertest_1.default)(app_1.default)
                .post('/api/invoices')
                .send({ nit: '123456789', base: 1000.00, iva: 210.00 });
            (0, vitest_1.expect)(res.status).toBe(201);
            (0, vitest_1.expect)(res.body).toHaveProperty('id');
            (0, vitest_1.expect)(res.body.nit).toBe('123456789');
            (0, vitest_1.expect)(res.body.base).toBe(1000.00);
            (0, vitest_1.expect)(res.body.iva).toBe(210.00);
            (0, vitest_1.expect)(res.body.total).toBe(1210.00);
            (0, vitest_1.expect)(res.body.status).toBe('draft');
            (0, vitest_1.expect)(res.body.factura).toBeNull();
        });
        (0, vitest_1.it)('should return 400 if nit is missing', async () => {
            const res = await (0, supertest_1.default)(app_1.default)
                .post('/api/invoices')
                .send({ base: 1000.00, iva: 210.00 });
            (0, vitest_1.expect)(res.status).toBe(400);
            (0, vitest_1.expect)(res.body).toHaveProperty('error');
        });
        (0, vitest_1.it)('should return 400 if base is missing', async () => {
            const res = await (0, supertest_1.default)(app_1.default)
                .post('/api/invoices')
                .send({ nit: '123456789', iva: 210.00 });
            (0, vitest_1.expect)(res.status).toBe(400);
            (0, vitest_1.expect)(res.body).toHaveProperty('error');
        });
        (0, vitest_1.it)('should return 400 if iva is missing', async () => {
            const res = await (0, supertest_1.default)(app_1.default)
                .post('/api/invoices')
                .send({ nit: '123456789', base: 1000.00 });
            (0, vitest_1.expect)(res.status).toBe(400);
            (0, vitest_1.expect)(res.body).toHaveProperty('error');
        });
    });
    (0, vitest_1.describe)('GET /api/invoices', () => {
        (0, vitest_1.it)('should return a list of invoices', async () => {
            await (0, supertest_1.default)(app_1.default).post('/api/invoices').send({ nit: '111', base: 100, iva: 21 });
            const res = await (0, supertest_1.default)(app_1.default).get('/api/invoices');
            (0, vitest_1.expect)(res.status).toBe(200);
            (0, vitest_1.expect)(res.body).toHaveProperty('facturas');
            (0, vitest_1.expect)(res.body).toHaveProperty('total');
            (0, vitest_1.expect)(Array.isArray(res.body.facturas)).toBe(true);
            (0, vitest_1.expect)(res.body.facturas.length).toBe(1);
        });
        (0, vitest_1.it)('should filter invoices by status draft', async () => {
            await (0, supertest_1.default)(app_1.default).post('/api/invoices').send({ nit: '111', base: 100, iva: 21 });
            await (0, supertest_1.default)(app_1.default).post('/api/invoices').send({ nit: '222', base: 200, iva: 42 });
            await (0, supertest_1.default)(app_1.default).post('/api/invoices').send({ nit: '333', base: 300, iva: 63 });
            const res = await (0, supertest_1.default)(app_1.default).get('/api/invoices?status=draft');
            (0, vitest_1.expect)(res.status).toBe(200);
            (0, vitest_1.expect)(res.body.facturas.length).toBe(3);
            res.body.facturas.forEach((inv) => {
                (0, vitest_1.expect)(inv.status).toBe('draft');
            });
        });
        (0, vitest_1.it)('should filter invoices by status final after confirming some', async () => {
            const inv1 = await (0, supertest_1.default)(app_1.default).post('/api/invoices').send({ nit: '111', base: 100, iva: 21 });
            const inv2 = await (0, supertest_1.default)(app_1.default).post('/api/invoices').send({ nit: '222', base: 200, iva: 42 });
            await (0, supertest_1.default)(app_1.default).post('/api/invoices').send({ nit: '333', base: 300, iva: 63 });
            await (0, supertest_1.default)(app_1.default).patch(`/api/invoices/${inv1.body.id}/confirm`);
            await (0, supertest_1.default)(app_1.default).patch(`/api/invoices/${inv2.body.id}/confirm`);
            const resFinal = await (0, supertest_1.default)(app_1.default).get('/api/invoices?status=final');
            (0, vitest_1.expect)(resFinal.status).toBe(200);
            (0, vitest_1.expect)(resFinal.body.facturas.length).toBe(2);
            resFinal.body.facturas.forEach((inv) => {
                (0, vitest_1.expect)(inv.status).toBe('final');
            });
            const resDraft = await (0, supertest_1.default)(app_1.default).get('/api/invoices?status=draft');
            (0, vitest_1.expect)(resDraft.status).toBe(200);
            (0, vitest_1.expect)(resDraft.body.facturas.length).toBe(1);
            (0, vitest_1.expect)(resDraft.body.facturas[0].status).toBe('draft');
        });
    });
    (0, vitest_1.describe)('GET /api/invoices/:id', () => {
        (0, vitest_1.it)('should return an invoice by id', async () => {
            const created = await (0, supertest_1.default)(app_1.default)
                .post('/api/invoices')
                .send({ nit: '123456789', base: 1000.00, iva: 210.00 });
            const res = await (0, supertest_1.default)(app_1.default).get(`/api/invoices/${created.body.id}`);
            (0, vitest_1.expect)(res.status).toBe(200);
            (0, vitest_1.expect)(res.body).toHaveProperty('id', created.body.id);
            (0, vitest_1.expect)(res.body).toHaveProperty('nit');
            (0, vitest_1.expect)(res.body).toHaveProperty('base');
            (0, vitest_1.expect)(res.body).toHaveProperty('iva');
            (0, vitest_1.expect)(res.body).toHaveProperty('total');
            (0, vitest_1.expect)(res.body).toHaveProperty('status');
        });
        (0, vitest_1.it)('should return 404 if invoice not found', async () => {
            const res = await (0, supertest_1.default)(app_1.default).get('/api/invoices/999');
            (0, vitest_1.expect)(res.status).toBe(404);
            (0, vitest_1.expect)(res.body).toHaveProperty('error');
        });
    });
    (0, vitest_1.describe)('DELETE /api/invoices/:id', () => {
        (0, vitest_1.it)('should delete a draft invoice', async () => {
            const created = await (0, supertest_1.default)(app_1.default)
                .post('/api/invoices')
                .send({ nit: '123456789', base: 1000.00, iva: 210.00 });
            const res = await (0, supertest_1.default)(app_1.default).delete(`/api/invoices/${created.body.id}`);
            (0, vitest_1.expect)(res.status).toBe(200);
            (0, vitest_1.expect)(res.body).toHaveProperty('message');
        });
        (0, vitest_1.it)('should return 400 if invoice is final', async () => {
            const created = await (0, supertest_1.default)(app_1.default)
                .post('/api/invoices')
                .send({ nit: '123456789', base: 1000.00, iva: 210.00 });
            await (0, supertest_1.default)(app_1.default).patch(`/api/invoices/${created.body.id}/confirm`);
            const res = await (0, supertest_1.default)(app_1.default).delete(`/api/invoices/${created.body.id}`);
            (0, vitest_1.expect)(res.status).toBe(400);
            (0, vitest_1.expect)(res.body).toHaveProperty('error');
        });
        (0, vitest_1.it)('should return 404 if invoice not found', async () => {
            const res = await (0, supertest_1.default)(app_1.default).delete('/api/invoices/999');
            (0, vitest_1.expect)(res.status).toBe(404);
            (0, vitest_1.expect)(res.body).toHaveProperty('error');
        });
    });
    (0, vitest_1.describe)('PATCH /api/invoices/:id/confirm', () => {
        (0, vitest_1.it)('should confirm a draft invoice', async () => {
            const created = await (0, supertest_1.default)(app_1.default)
                .post('/api/invoices')
                .send({ nit: '123456789', base: 1000.00, iva: 210.00 });
            const res = await (0, supertest_1.default)(app_1.default).patch(`/api/invoices/${created.body.id}/confirm`);
            (0, vitest_1.expect)(res.status).toBe(200);
            (0, vitest_1.expect)(res.body.status).toBe('final');
            (0, vitest_1.expect)(res.body.factura).toMatch(/^BT\d{3}$/);
        });
        (0, vitest_1.it)('should return 400 if invoice is already final', async () => {
            const created = await (0, supertest_1.default)(app_1.default)
                .post('/api/invoices')
                .send({ nit: '123456789', base: 1000.00, iva: 210.00 });
            await (0, supertest_1.default)(app_1.default).patch(`/api/invoices/${created.body.id}/confirm`);
            const res = await (0, supertest_1.default)(app_1.default).patch(`/api/invoices/${created.body.id}/confirm`);
            (0, vitest_1.expect)(res.status).toBe(400);
            (0, vitest_1.expect)(res.body).toHaveProperty('error');
        });
    });
});
