import { Role } from '@prisma/client';
import { Router } from 'express';
import { authenticate } from '../../shared/middleware/auth.middleware';
import { authorize } from '../../shared/middleware/rbac.middleware';
import { validate } from '../../shared/middleware/validate.middleware';
import { asyncHandler } from '../../shared/utils/async-handler';
import { UserController } from './users.controller';
import { UserRepository } from './users.repository';
import { UserService } from './users.service';
import { createUserSchema } from './users.validator';

const repository = new UserRepository();
const service = new UserService(repository);
const controller = new UserController(service);

export const userRoutes = Router();

userRoutes.use(authenticate);
userRoutes.use(authorize([Role.PLATFORM_ADMIN, Role.INSTITUTE_ADMIN]));

userRoutes.post('/', validate(createUserSchema), asyncHandler(controller.create));
userRoutes.get('/', asyncHandler(controller.list));
