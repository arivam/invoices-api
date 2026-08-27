"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.config = void 0;
exports.config = {
    get db() {
        return {
            host: process.env.DB_HOST || 'localhost',
            port: parseInt(process.env.DB_PORT || '5432'),
            user: process.env.DB_USER || 'postgres',
            password: process.env.DB_PASSWORD || 'postgres',
            database: process.env.DB_NAME || 'invoices_db',
        };
    },
    get repositoryType() {
        return process.env.REPOSITORY_TYPE || 'map';
    },
    get invoicePrefix() {
        return process.env.INVOICE_PREFIX || 'BT';
    },
    get invoiceCounter() {
        return parseInt(process.env.INVOICE_COUNTER || '1');
    },
    get apiToken() {
        return process.env.API_TOKEN || 'test-token-123';
    },
};
