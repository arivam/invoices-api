"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MapInvoiceRepository = void 0;
const config_1 = require("../config");
const invoices = new Map();
let nextId = config_1.config.invoiceCounter;
exports.MapInvoiceRepository = {
    findAll: async () => {
        return Array.from(invoices.values());
    },
    findById: async (id) => {
        return invoices.get(id);
    },
    save: async (invoice) => {
        invoices.set(invoice.id, invoice);
        return invoice;
    },
    update: async (invoice) => {
        if (invoices.has(invoice.id)) {
            invoices.set(invoice.id, invoice);
        }
        return invoice;
    },
    delete: async (id) => {
        return invoices.delete(id);
    },
    getNextId: async () => {
        return nextId++;
    },
    clear: async () => {
        invoices.clear();
        nextId = config_1.config.invoiceCounter;
    },
};
