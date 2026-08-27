import { Invoice, InvoiceRepository } from '../types/invoice';
import { NotFoundError } from '../types/errors';

export const GetInvoice = {
  execute: async (repository: InvoiceRepository, id: number): Promise<Invoice> => {
    const invoice = await repository.findById(id);

    if (!invoice) {
      throw new NotFoundError('Factura no encontrada');
    }

    return invoice;
  },
};
