import { Router } from 'express';
import { asyncHandler } from '../../shared/utils/async-handler';
import { authenticate } from '../../shared/middleware/auth.middleware';
import { validate } from '../../shared/middleware/validate.middleware';
import { AuthController } from './auth.controller';
import { AuthRepository } from './auth.repository';
import { AuthService } from './auth.service';
import { loginSchema, registerSchema } from './auth.validator';

const repository = new AuthRepository();
const service = new AuthService(repository);
const controller = new AuthController(service);

export const authRoutes = Router();

authRoutes.post('/register', validate(registerSchema), asyncHandler(controller.register));
authRoutes.post('/login', validate(loginSchema), asyncHandler(controller.login));
authRoutes.get('/me', authenticate, asyncHandler(controller.me));
