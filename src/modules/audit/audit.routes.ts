import { Role } from '@prisma/client';
import { Router } from 'express';
import { authenticate } from '../../shared/middleware/auth.middleware';
import { authorize } from '../../shared/middleware/rbac.middleware';
import { validate } from '../../shared/middleware/validate.middleware';
import { asyncHandler } from '../../shared/utils/async-handler';
import { AuditController } from './audit.controller';
import { AuditService } from './audit.service';
import { listAuditByFlagSchema, listAuditSchema } from './audit.validator';

const service = new AuditService();
const controller = new AuditController(service);

export const auditRoutes = Router();

auditRoutes.use(authenticate);
auditRoutes.use(authorize([Role.PLATFORM_ADMIN, Role.INSTITUTE_ADMIN]));

auditRoutes.get('/', validate(listAuditSchema), asyncHandler(controller.list));
auditRoutes.get('/flags/:flagKey', validate(listAuditByFlagSchema), asyncHandler(controller.listByFlag));
