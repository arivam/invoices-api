"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ListInvoices = void 0;
exports.ListInvoices = {
    execute: async (repository, status) => {
        let invoices = await repository.findAll();
        if (status) {
            invoices = invoices.filter(inv => inv.status === status);
        }
        return invoices;
    },
};
