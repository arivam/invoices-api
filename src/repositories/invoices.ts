import { Invoice, InvoiceRepository } from '../types/invoice';
import { config } from '../config';

const invoices = new Map<number, Invoice>();
let nextId = config.invoiceCounter;

export const MapInvoiceRepository: InvoiceRepository = {
  findAll: async (): Promise<Invoice[]> => {
    return Array.from(invoices.values());
  },

  findById: async (id: number): Promise<Invoice | undefined> => {
    return invoices.get(id);
  },

  save: async (invoice: Invoice): Promise<Invoice> => {
    invoices.set(invoice.id, invoice);
    return invoice;
  },

  update: async (invoice: Invoice): Promise<Invoice> => {
    if (invoices.has(invoice.id)) {
      invoices.set(invoice.id, invoice);
    }
    return invoice;
  },

  delete: async (id: number): Promise<boolean> => {
    return invoices.delete(id);
  },

  getNextId: async (): Promise<number> => {
    return nextId++;
  },

  clear: async (): Promise<void> => {
    invoices.clear();
    nextId = config.invoiceCounter;
  },
};
