"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ConfirmInvoice = void 0;
const errors_1 = require("../types/errors");
const config_1 = require("../config");
exports.ConfirmInvoice = {
    execute: async (repository, id) => {
        const invoice = await repository.findById(id);
        if (!invoice) {
            throw new errors_1.NotFoundError('Factura no encontrada');
        }
        if (invoice.status === 'final') {
            throw new errors_1.BadRequestError('La factura ya está en estado final');
        }
        const nextNumber = await repository.getNextId();
        const factura = `${config_1.config.invoicePrefix}${String(nextNumber).padStart(3, '0')}`;
        const updatedInvoice = {
            ...invoice,
            status: 'final',
            factura,
            updated_at: new Date().toISOString(),
        };
        return repository.update(updatedInvoice);
    },
};
