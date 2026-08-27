import { Invoice, InvoiceRepository } from '../types/invoice';

export const ListInvoices = {
  execute: async (repository: InvoiceRepository, status?: string): Promise<Invoice[]> => {
    let invoices = await repository.findAll();

    if (status) {
      invoices = invoices.filter(inv => inv.status === status);
    }

    return invoices;
  },
};
