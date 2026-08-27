import 'dotenv/config';
import express from 'express';
import invoiceRoutes from './routes/invoices';
import { requestLogger } from './middleware/request-logger';

const app = express();
app.use(express.json());
app.use(requestLogger);

app.get('/api/test', (_req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/invoices', invoiceRoutes);

export default app;
