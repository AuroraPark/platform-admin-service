import { NextFunction, Request, Response } from 'express';
import { AppError } from '../errors/app.error';
import { verifyToken } from '../utils/jwt';

export const authenticate = (req: Request, _res: Response, next: NextFunction): void => {
  if (req.method === 'OPTIONS') {
    next();
    return;
  }

  const authHeader = req.headers.authorization;

  if (!authHeader?.startsWith('Bearer ')) {
    throw new AppError('Missing or invalid authorization header', 401);
  }

  try {
    const token = authHeader.slice(7);
    const payload = verifyToken(token);

    req.auth = {
      userId: payload.sub,
      role: payload.role,
      instituteId: payload.instituteId,
      accessToken: token
    };
  } catch {
    throw new AppError('Invalid or expired token', 401);
  }

  next();
};
