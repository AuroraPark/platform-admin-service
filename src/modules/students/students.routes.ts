import { Role } from '@prisma/client';
import { Router } from 'express';
import { authenticate } from '../../shared/middleware/auth.middleware';
import { authorize } from '../../shared/middleware/rbac.middleware';
import { validate } from '../../shared/middleware/validate.middleware';
import { asyncHandler } from '../../shared/utils/async-handler';
import { StudentController } from './students.controller';
import { StudentRepository } from './students.repository';
import { StudentService } from './students.service';
import { createStudentSchema } from './students.validator';

const repository = new StudentRepository();
const service = new StudentService(repository);
const controller = new StudentController(service);

export const studentRoutes = Router();

studentRoutes.use(authenticate);
studentRoutes.use(authorize([Role.PLATFORM_ADMIN, Role.INSTITUTE_ADMIN]));

studentRoutes.post('/', validate(createStudentSchema), asyncHandler(controller.create));
