import { Role } from '@prisma/client';
import { Router } from 'express';
import { authenticate } from '../../shared/middleware/auth.middleware';
import { authorize } from '../../shared/middleware/rbac.middleware';
import { validate } from '../../shared/middleware/validate.middleware';
import { asyncHandler } from '../../shared/utils/async-handler';
import { FeatureFlagController } from './feature-flags.controller';
import { FeatureFlagRepository } from './feature-flags.repository';
import { FeatureFlagService } from './feature-flags.service';
import { createFlagSchema, fetchFlagsSchema, toggleFlagSchema, updateFlagSchema } from './feature-flags.validator';

const repository = new FeatureFlagRepository();
const service = new FeatureFlagService(repository);
const controller = new FeatureFlagController(service);

export const featureFlagRoutes = Router();

featureFlagRoutes.use(authenticate);

featureFlagRoutes.get(
  '/',
  authorize([Role.PLATFORM_ADMIN, Role.INSTITUTE_ADMIN]),
  validate(fetchFlagsSchema),
  asyncHandler(controller.fetchFlags)
);

featureFlagRoutes.post(
  '/',
  authorize([Role.PLATFORM_ADMIN]),
  validate(createFlagSchema),
  asyncHandler(controller.createFlag)
);

featureFlagRoutes.patch(
  '/:flagKey',
  authorize([Role.PLATFORM_ADMIN]),
  validate(updateFlagSchema),
  asyncHandler(controller.updateFlag)
);

featureFlagRoutes.patch(
  '/:flagKey/toggle',
  authorize([Role.PLATFORM_ADMIN]),
  validate(toggleFlagSchema),
  asyncHandler(controller.toggleFlag)
);
