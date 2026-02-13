import { NextFunction, Request, Response } from 'express';
import { AppError } from '../errors/app.error';
import { logger } from '../../config/logger';

export const errorMiddleware = (error: unknown, _req: Request, res: Response, _next: NextFunction): void => {
  if (error instanceof AppError) {
    res.status(error.statusCode).json({ message: error.message });
    return;
  }

  logger.error('Unhandled error', error);
  res.status(500).json({ message: 'Internal server error' });
};
