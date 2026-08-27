import { InvoiceRepository } from '../types/invoice';
import { NotFoundError, BadRequestError } from '../types/errors';

export const DeleteInvoice = {
  execute: async (repository: InvoiceRepository, id: number): Promise<void> => {
    const invoice = await repository.findById(id);

    if (!invoice) {
      throw new NotFoundError('Factura no encontrada');
    }

    if (invoice.status === 'final') {
      throw new BadRequestError('No se puede eliminar una factura en estado final');
    }

    await repository.delete(id);
  },
};
