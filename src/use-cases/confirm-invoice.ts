import { Invoice, InvoiceRepository } from '../types/invoice';
import { NotFoundError, BadRequestError } from '../types/errors';
import { config } from '../config';

export const ConfirmInvoice = {
  execute: async (repository: InvoiceRepository, id: number): Promise<Invoice> => {
    const invoice = await repository.findById(id);

    if (!invoice) {
      throw new NotFoundError('Factura no encontrada');
    }

    if (invoice.status === 'final') {
      throw new BadRequestError('La factura ya está en estado final');
    }

    const nextNumber = await repository.getNextId();
    const factura = `${config.invoicePrefix}${String(nextNumber).padStart(3, '0')}`;

    const updatedInvoice: Invoice = {
      ...invoice,
      status: 'final',
      factura,
      updated_at: new Date().toISOString(),
    };

    return repository.update(updatedInvoice);
  },
};
