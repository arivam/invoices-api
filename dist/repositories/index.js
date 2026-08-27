"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.closeRepository = exports.getRepository = exports.initRepository = void 0;
const invoices_1 = require("./invoices");
const postgres_invoices_1 = require("./postgres-invoices");
const database_1 = require("../infraestructure/database");
const config_1 = require("../config");
let repository = null;
const initRepository = async () => {
    if (config_1.config.repositoryType === 'postgres') {
        await (0, database_1.connectDB)();
        repository = postgres_invoices_1.PostgresInvoiceRepository;
        console.log('✓ Repositorio: PostgreSQL');
    }
    else {
        repository = invoices_1.MapInvoiceRepository;
        console.log('✓ Repositorio: Map (memoria)');
    }
};
exports.initRepository = initRepository;
const getRepository = () => {
    if (!repository) {
        throw new Error('Repositorio no inicializado. Llama a initRepository() primero.');
    }
    return repository;
};
exports.getRepository = getRepository;
const closeRepository = async () => {
    if (config_1.config.repositoryType === 'postgres') {
        await (0, database_1.disconnectDB)();
    }
    repository = null;
};
exports.closeRepository = closeRepository;
