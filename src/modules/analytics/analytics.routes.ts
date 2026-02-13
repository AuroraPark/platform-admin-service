import { Role } from '@prisma/client';
import { Router } from 'express';
import { authenticate } from '../../shared/middleware/auth.middleware';
import { authorize } from '../../shared/middleware/rbac.middleware';
import { validate } from '../../shared/middleware/validate.middleware';
import { asyncHandler } from '../../shared/utils/async-handler';
import { AnalyticsController } from './analytics.controller';
import { AnalyticsRepository } from './analytics.repository';
import { AnalyticsService } from './analytics.service';
import { monitoringQuerySchema, studentStatisticsQuerySchema } from './analytics.validator';

const repository = new AnalyticsRepository();
const service = new AnalyticsService(repository);
const controller = new AnalyticsController(service);

export const analyticsRoutes = Router();

analyticsRoutes.use(authenticate);
analyticsRoutes.use(authorize([Role.PLATFORM_ADMIN, Role.INSTITUTE_ADMIN]));

analyticsRoutes.get('/student-statistics', validate(studentStatisticsQuerySchema), asyncHandler(controller.getStudentStatistics));
analyticsRoutes.get('/monitoring', validate(monitoringQuerySchema), asyncHandler(controller.getMonitoring));
