"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CreateInvoice = void 0;
exports.CreateInvoice = {
    execute: async (repository, nit, base, iva) => {
        const now = new Date().toISOString();
        const id = await repository.getNextId();
        const invoice = {
            id,
            factura: null,
            nit,
            base,
            iva,
            total: base + iva,
            status: 'draft',
            created_at: now,
            updated_at: now,
        };
        return repository.save(invoice);
    },
};
