import { Router } from 'express';
import { authRoutes } from './modules/auth/auth.routes';
import { instituteRoutes } from './modules/institutes/institutes.routes';
import { userRoutes } from './modules/users/users.routes';
import { featureFlagRoutes } from './modules/featureFlags/feature-flags.routes';
import { analyticsRoutes } from './modules/analytics/analytics.routes';
import { auditRoutes } from './modules/audit/audit.routes';
import { studentRoutes } from './modules/students/students.routes';

export const apiRouter = Router();

apiRouter.use('/auth', authRoutes);
apiRouter.use('/institutes', instituteRoutes);
apiRouter.use('/users', userRoutes);
apiRouter.use('/feature-flags', featureFlagRoutes);
apiRouter.use('/analytics', analyticsRoutes);
apiRouter.use('/audit', auditRoutes);
apiRouter.use('/students', studentRoutes);
