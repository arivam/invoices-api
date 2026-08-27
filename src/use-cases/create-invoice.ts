import { Invoice, InvoiceRepository } from '../types/invoice';

export const CreateInvoice = {
  execute: async (repository: InvoiceRepository, nit: string, base: number, iva: number): Promise<Invoice> => {
    const now = new Date().toISOString();
    const id = await repository.getNextId();
    const invoice: Invoice = {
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
