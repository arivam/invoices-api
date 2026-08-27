import { Request, Response, NextFunction } from 'express';
import { AppError } from '../types/errors';
import { config } from '../config';

export const authMiddleware = (req: Request, res: Response, next: NextFunction) => {
  const token = req.headers.authorization?.replace('Bearer ', '');

  if (!token || token !== config.apiToken) {
    const error = new AppError('No autorizado', 401);
    return res.status(error.statusCode).json({ error: error.message });
  }

  next();
};
