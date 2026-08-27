"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GetInvoice = void 0;
const errors_1 = require("../types/errors");
exports.GetInvoice = {
    execute: async (repository, id) => {
        const invoice = await repository.findById(id);
        if (!invoice) {
            throw new errors_1.NotFoundError('Factura no encontrada');
        }
        return invoice;
    },
};
