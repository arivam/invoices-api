import { Router } from 'express';
import { InvoiceController } from '../controllers/invoices';
import { authMiddleware } from '../middleware/auth';

const router = Router();

router.post('/', InvoiceController.create);
router.get('/', InvoiceController.list);
router.get('/:id', InvoiceController.getById);
router.patch('/:id/confirm', InvoiceController.confirm);
router.delete('/:id', InvoiceController.delete);

router.get('/protected/secret', authMiddleware, (req, res) => {
  res.json({ message: '¡Contenido secreto!' });
});

export default router;
