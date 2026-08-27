export interface Invoice {
  id: number;
  factura: string | null;
  nit: string;
  base: number;
  iva: number;
  total: number;
  status: 'draft' | 'final';
  created_at: string;
  updated_at: string;
}

export interface InvoiceRepository {
  findAll(): Promise<Invoice[]>;
  findById(id: number): Promise<Invoice | undefined>;
  save(invoice: Invoice): Promise<Invoice>;
  update(invoice: Invoice): Promise<Invoice>;
  delete(id: number): Promise<boolean>;
  getNextId(): Promise<number>;
  clear(): Promise<void>;
}
