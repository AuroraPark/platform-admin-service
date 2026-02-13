import { app } from './app';
import { env } from './config/env';
import { logger } from './config/logger';
import { prisma } from './infrastructure/database/prisma.client';

const server = app.listen(env.PORT, () => {
  logger.info(`platform-admin-service listening on port ${env.PORT}`);
});

const shutdown = async (signal: string): Promise<void> => {
  logger.info(`Received ${signal}. Shutting down gracefully.`);
  await prisma.$disconnect();
  server.close(() => process.exit(0));
};

process.on('SIGINT', () => {
  void shutdown('SIGINT');
});

process.on('SIGTERM', () => {
  void shutdown('SIGTERM');
});
