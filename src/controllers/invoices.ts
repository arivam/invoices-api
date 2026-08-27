import { Request, Response } from 'express';
import { CreateInvoice } from '../use-cases/create-invoice';
import { ListInvoices } from '../use-cases/list-invoices';
import { GetInvoice } from '../use-cases/get-invoice';
import { ConfirmInvoice } from '../use-cases/confirm-invoice';
import { DeleteInvoice } from '../use-cases/delete-invoice';
import { getRepository } from '../repositories';
import { BadRequestError, NotFoundError } from '../types/errors';

const getTimestamp = (): string => {
  const now = new Date();
  const date = now.toISOString().split('T')[0];
  const time = now.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  return `${date} ${time}`;
};

export const InvoiceController = {
  create: async (req: Request, res: Response) => {
    try {
      const { nit, base, iva } = req.body;

      if (!nit || base === undefined || iva === undefined) {
        throw new BadRequestError('nit, base e iva son campos obligatorios');
      }

      const invoice = await CreateInvoice.execute(getRepository(), nit, base, iva);
      res.status(201).json(invoice);
      console.log(`✓ ${getTimestamp()} POST /api/invoices 201 - Factura creada: id=${invoice.id}`);
    } catch (error) {
      if (error instanceof BadRequestError) {
        console.error(`✗ ${getTimestamp()} POST /api/invoices 400 - ${error.message}`);
        return res.status(error.statusCode).json({ error: error.message });
      }
      console.error(`✗ ${getTimestamp()} POST /api/invoices 500 - Error interno`);
      res.status(500).json({ error: 'Error interno del servidor' });
    }
  },

  list: async (req: Request, res: Response) => {
    try {
      const { status } = req.query;
      const invoices = await ListInvoices.execute(getRepository(), status as string);
      res.status(200).json({ facturas: invoices, total: invoices.length });
      console.log(`✓ ${getTimestamp()} GET /api/invoices 200 - ${invoices.length} facturas`);
    } catch (error) {
      console.error(`✗ ${getTimestamp()} GET /api/invoices 500 - Error interno`);
      res.status(500).json({ error: 'Error interno del servidor' });
    }
  },

  getById: async (req: Request<{ id: string }>, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        throw new BadRequestError('ID inválido');
      }
      const invoice = await GetInvoice.execute(getRepository(), id);
      res.status(200).json(invoice);
      console.log(`✓ ${getTimestamp()} GET /api/invoices/${id} 200 - Factura encontrada`);
    } catch (error) {
      if (error instanceof NotFoundError || error instanceof BadRequestError) {
        console.error(`✗ ${getTimestamp()} GET /api/invoices/${req.params.id} ${error.statusCode} - ${error.message}`);
        return res.status(error.statusCode).json({ error: error.message });
      }
      console.error(`✗ ${getTimestamp()} GET /api/invoices/${req.params.id} 500 - Error interno`);
      res.status(500).json({ error: 'Error interno del servidor' });
    }
  },

  confirm: async (req: Request<{ id: string }>, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        throw new BadRequestError('ID inválido');
      }
      const invoice = await ConfirmInvoice.execute(getRepository(), id);
      res.status(200).json(invoice);
      console.log(`✓ ${getTimestamp()} PATCH /api/invoices/${id}/confirm 200 - Confirmada: ${invoice.factura}`);
    } catch (error) {
      if (error instanceof NotFoundError || error instanceof BadRequestError) {
        console.error(`✗ ${getTimestamp()} PATCH /api/invoices/${req.params.id}/confirm ${error.statusCode} - ${error.message}`);
        return res.status(error.statusCode).json({ error: error.message });
      }
      console.error(`✗ ${getTimestamp()} PATCH /api/invoices/${req.params.id}/confirm 500 - Error interno`);
      res.status(500).json({ error: 'Error interno del servidor' });
    }
  },

  delete: async (req: Request<{ id: string }>, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        throw new BadRequestError('ID inválido');
      }
      await DeleteInvoice.execute(getRepository(), id);
      res.status(200).json({ message: 'Factura eliminada' });
      console.log(`✓ ${getTimestamp()} DELETE /api/invoices/${id} 200 - Eliminada`);
    } catch (error) {
      if (error instanceof NotFoundError || error instanceof BadRequestError) {
        console.error(`✗ ${getTimestamp()} DELETE /api/invoices/${req.params.id} ${error.statusCode} - ${error.message}`);
        return res.status(error.statusCode).json({ error: error.message });
      }
      console.error(`✗ ${getTimestamp()} DELETE /api/invoices/${req.params.id} 500 - Error interno`);
      res.status(500).json({ error: 'Error interno del servidor' });
    }
  },
};
