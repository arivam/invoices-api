"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DeleteInvoice = void 0;
const errors_1 = require("../types/errors");
exports.DeleteInvoice = {
    execute: async (repository, id) => {
        const invoice = await repository.findById(id);
        if (!invoice) {
            throw new errors_1.NotFoundError('Factura no encontrada');
        }
        if (invoice.status === 'final') {
            throw new errors_1.BadRequestError('No se puede eliminar una factura en estado final');
        }
        await repository.delete(id);
    },
};
