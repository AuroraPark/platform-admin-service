import { Role } from '@prisma/client';
import { Router } from 'express';
import { authenticate } from '../../shared/middleware/auth.middleware';
import { authorize } from '../../shared/middleware/rbac.middleware';
import { validate } from '../../shared/middleware/validate.middleware';
import { asyncHandler } from '../../shared/utils/async-handler';
import { InstituteController } from './institutes.controller';
import { InstituteRepository } from './institutes.repository';
import { InstituteService } from './institutes.service';
import { createInstituteSchema, instituteIdParamSchema, updateInstituteSchema } from './institutes.validator';

const repository = new InstituteRepository();
const service = new InstituteService(repository);
const controller = new InstituteController(service);

export const instituteRoutes = Router();

instituteRoutes.use(authenticate);

instituteRoutes.post(
  '/',
  authorize([Role.PLATFORM_ADMIN]),
  validate(createInstituteSchema),
  asyncHandler(controller.create)
);
instituteRoutes.get('/', authorize([Role.PLATFORM_ADMIN, Role.INSTITUTE_ADMIN]), asyncHandler(controller.list));
instituteRoutes.patch(
  '/:id',
  authorize([Role.PLATFORM_ADMIN, Role.INSTITUTE_ADMIN]),
  validate(updateInstituteSchema),
  asyncHandler(controller.update)
);
instituteRoutes.delete(
  '/:id',
  authorize([Role.PLATFORM_ADMIN]),
  validate(instituteIdParamSchema),
  asyncHandler(controller.delete)
);
