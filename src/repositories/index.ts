import { InvoiceRepository } from '../types/invoice';
import { MapInvoiceRepository } from './invoices';
import { PostgresInvoiceRepository } from './postgres-invoices';
import { connectDB, disconnectDB } from '../infraestructure/database';
import { config } from '../config';

let repository: InvoiceRepository | null = null;

export const initRepository = async (): Promise<void> => {
  if (config.repositoryType === 'postgres') {
    await connectDB();
    repository = PostgresInvoiceRepository;
    console.log('✓ Repositorio: PostgreSQL');
  } else {
    repository = MapInvoiceRepository;
    console.log('✓ Repositorio: Map (memoria)');
  }
};

export const getRepository = (): InvoiceRepository => {
  if (!repository) {
    throw new Error('Repositorio no inicializado. Llama a initRepository() primero.');
  }
  return repository;
};

export const closeRepository = async (): Promise<void> => {
  if (config.repositoryType === 'postgres') {
    await disconnectDB();
  }

  repository = null;
};
