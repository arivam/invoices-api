"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.InvoiceController = void 0;
const create_invoice_1 = require("../use-cases/create-invoice");
const list_invoices_1 = require("../use-cases/list-invoices");
const get_invoice_1 = require("../use-cases/get-invoice");
const confirm_invoice_1 = require("../use-cases/confirm-invoice");
const delete_invoice_1 = require("../use-cases/delete-invoice");
const repositories_1 = require("../repositories");
const errors_1 = require("../types/errors");
const getTimestamp = () => {
    const now = new Date();
    const date = now.toISOString().split('T')[0];
    const time = now.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    return `${date} ${time}`;
};
exports.InvoiceController = {
    create: async (req, res) => {
        try {
            const { nit, base, iva } = req.body;
            if (!nit || base === undefined || iva === undefined) {
                throw new errors_1.BadRequestError('nit, base e iva son campos obligatorios');
            }
            const invoice = await create_invoice_1.CreateInvoice.execute((0, repositories_1.getRepository)(), nit, base, iva);
            res.status(201).json(invoice);
            console.log(`✓ ${getTimestamp()} POST /api/invoices 201 - Factura creada: id=${invoice.id}`);
        }
        catch (error) {
            if (error instanceof errors_1.BadRequestError) {
                console.error(`✗ ${getTimestamp()} POST /api/invoices 400 - ${error.message}`);
                return res.status(error.statusCode).json({ error: error.message });
            }
            console.error(`✗ ${getTimestamp()} POST /api/invoices 500 - Error interno`);
            res.status(500).json({ error: 'Error interno del servidor' });
        }
    },
    list: async (req, res) => {
        try {
            const { status } = req.query;
            const invoices = await list_invoices_1.ListInvoices.execute((0, repositories_1.getRepository)(), status);
            res.status(200).json({ facturas: invoices, total: invoices.length });
            console.log(`✓ ${getTimestamp()} GET /api/invoices 200 - ${invoices.length} facturas`);
        }
        catch (error) {
            console.error(`✗ ${getTimestamp()} GET /api/invoices 500 - Error interno`);
            res.status(500).json({ error: 'Error interno del servidor' });
        }
    },
    getById: async (req, res) => {
        try {
            const id = parseInt(req.params.id);
            if (isNaN(id)) {
                throw new errors_1.BadRequestError('ID inválido');
            }
            const invoice = await get_invoice_1.GetInvoice.execute((0, repositories_1.getRepository)(), id);
            res.status(200).json(invoice);
            console.log(`✓ ${getTimestamp()} GET /api/invoices/${id} 200 - Factura encontrada`);
        }
        catch (error) {
            if (error instanceof errors_1.NotFoundError || error instanceof errors_1.BadRequestError) {
                console.error(`✗ ${getTimestamp()} GET /api/invoices/${req.params.id} ${error.statusCode} - ${error.message}`);
                return res.status(error.statusCode).json({ error: error.message });
            }
            console.error(`✗ ${getTimestamp()} GET /api/invoices/${req.params.id} 500 - Error interno`);
            res.status(500).json({ error: 'Error interno del servidor' });
        }
    },
    confirm: async (req, res) => {
        try {
            const id = parseInt(req.params.id);
            if (isNaN(id)) {
                throw new errors_1.BadRequestError('ID inválido');
            }
            const invoice = await confirm_invoice_1.ConfirmInvoice.execute((0, repositories_1.getRepository)(), id);
            res.status(200).json(invoice);
            console.log(`✓ ${getTimestamp()} PATCH /api/invoices/${id}/confirm 200 - Confirmada: ${invoice.factura}`);
        }
        catch (error) {
            if (error instanceof errors_1.NotFoundError || error instanceof errors_1.BadRequestError) {
                console.error(`✗ ${getTimestamp()} PATCH /api/invoices/${req.params.id}/confirm ${error.statusCode} - ${error.message}`);
                return res.status(error.statusCode).json({ error: error.message });
            }
            console.error(`✗ ${getTimestamp()} PATCH /api/invoices/${req.params.id}/confirm 500 - Error interno`);
            res.status(500).json({ error: 'Error interno del servidor' });
        }
    },
    delete: async (req, res) => {
        try {
            const id = parseInt(req.params.id);
            if (isNaN(id)) {
                throw new errors_1.BadRequestError('ID inválido');
            }
            await delete_invoice_1.DeleteInvoice.execute((0, repositories_1.getRepository)(), id);
            res.status(200).json({ message: 'Factura eliminada' });
            console.log(`✓ ${getTimestamp()} DELETE /api/invoices/${id} 200 - Eliminada`);
        }
        catch (error) {
            if (error instanceof errors_1.NotFoundError || error instanceof errors_1.BadRequestError) {
                console.error(`✗ ${getTimestamp()} DELETE /api/invoices/${req.params.id} ${error.statusCode} - ${error.message}`);
                return res.status(error.statusCode).json({ error: error.message });
            }
            console.error(`✗ ${getTimestamp()} DELETE /api/invoices/${req.params.id} 500 - Error interno`);
            res.status(500).json({ error: 'Error interno del servidor' });
        }
    },
};
