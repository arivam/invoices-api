"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const invoices_1 = require("../controllers/invoices");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
router.post('/', invoices_1.InvoiceController.create);
router.get('/', invoices_1.InvoiceController.list);
router.get('/:id', invoices_1.InvoiceController.getById);
router.patch('/:id/confirm', invoices_1.InvoiceController.confirm);
router.delete('/:id', invoices_1.InvoiceController.delete);
router.get('/protected/secret', auth_1.authMiddleware, (req, res) => {
    res.json({ message: '¡Contenido secreto!' });
});
exports.default = router;
