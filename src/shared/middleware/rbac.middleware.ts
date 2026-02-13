import { Role } from '@prisma/client';
import { NextFunction, Request, Response } from 'express';
import { AppError } from '../errors/app.error';

export const authorize = (allowedRoles: Role[]) => (req: Request, _res: Response, next: NextFunction): void => {
  if (!req.auth) {
    throw new AppError('Unauthenticated request', 401);
  }

  if (!allowedRoles.includes(req.auth.role)) {
    throw new AppError('Insufficient permissions', 403);
  }

  next();
};
