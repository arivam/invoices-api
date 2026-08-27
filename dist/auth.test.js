"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const vitest_1 = require("vitest");
const supertest_1 = __importDefault(require("supertest"));
const app_1 = __importDefault(require("./app"));
(0, vitest_1.describe)('GET /api/invoices/protected/secret', () => {
    (0, vitest_1.it)('should return 401 without token', async () => {
        const res = await (0, supertest_1.default)(app_1.default).get('/api/invoices/protected/secret');
        (0, vitest_1.expect)(res.status).toBe(401);
        (0, vitest_1.expect)(res.body).toHaveProperty('error');
    });
    (0, vitest_1.it)('should return 401 with invalid token', async () => {
        const res = await (0, supertest_1.default)(app_1.default)
            .get('/api/invoices/protected/secret')
            .set('Authorization', 'Bearer invalid-token');
        (0, vitest_1.expect)(res.status).toBe(401);
        (0, vitest_1.expect)(res.body).toHaveProperty('error');
    });
    (0, vitest_1.it)('should return 200 with valid token', async () => {
        const res = await (0, supertest_1.default)(app_1.default)
            .get('/api/invoices/protected/secret')
            .set('Authorization', 'Bearer test-token-123');
        (0, vitest_1.expect)(res.status).toBe(200);
        (0, vitest_1.expect)(res.body).toHaveProperty('message');
    });
});
