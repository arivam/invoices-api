import { pool } from '../infraestructure/database';
import { Invoice, InvoiceRepository } from '../types/invoice';

export const PostgresInvoiceRepository: InvoiceRepository = {
  findAll: async (): Promise<Invoice[]> => {
    const result = await pool.query('SELECT * FROM invoices ORDER BY id');
    return result.rows.map(mapRowToInvoice);
  },

  findById: async (id: number): Promise<Invoice | undefined> => {
    const result = await pool.query('SELECT * FROM invoices WHERE id = $1', [id]);
    return result.rows[0] ? mapRowToInvoice(result.rows[0]) : undefined;
  },

  save: async (invoice: Invoice): Promise<Invoice> => {
    const result = await pool.query(
      `INSERT INTO invoices (id, factura, nit, base, iva, total, status, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING *`,
      [invoice.id, invoice.factura, invoice.nit, invoice.base, invoice.iva, invoice.total, invoice.status, invoice.created_at, invoice.updated_at]
    );
    return mapRowToInvoice(result.rows[0]);
  },

  update: async (invoice: Invoice): Promise<Invoice> => {
    const result = await pool.query(
      `UPDATE invoices 
       SET factura = $2, nit = $3, base = $4, iva = $5, total = $6, status = $7, updated_at = $8
       WHERE id = $1
       RETURNING *`,
      [invoice.id, invoice.factura, invoice.nit, invoice.base, invoice.iva, invoice.total, invoice.status, invoice.updated_at]
    );
    return mapRowToInvoice(result.rows[0]);
  },

  delete: async (id: number): Promise<boolean> => {
    const result = await pool.query('DELETE FROM invoices WHERE id = $1', [id]);
    return (result.rowCount ?? 0) > 0;
  },

  getNextId: async (): Promise<number> => {
    const result = await pool.query('SELECT COALESCE(MAX(id), 0) + 1 as next_id FROM invoices');
    return parseInt(result.rows[0].next_id);
  },

  clear: async (): Promise<void> => {
    await pool.query('DELETE FROM invoices');
  },
};

const mapRowToInvoice = (row: any): Invoice => ({
  id: row.id,
  factura: row.factura,
  nit: row.nit,
  base: parseFloat(row.base),
  iva: parseFloat(row.iva),
  total: parseFloat(row.total),
  status: row.status,
  created_at: row.created_at,
  updated_at: row.updated_at,
});
