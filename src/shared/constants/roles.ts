import { Role } from '@prisma/client';

export const ROLES = {
  PLATFORM_ADMIN: Role.PLATFORM_ADMIN,
  INSTITUTE_ADMIN: Role.INSTITUTE_ADMIN
} as const;
