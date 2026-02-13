import { Role, User } from '@prisma/client';
import { prisma } from '../../infrastructure/database/prisma.client';

export class UserRepository {
  create(data: {
    name: string;
    email: string;
    passwordHash: string;
    role: Role;
    instituteId: string | null;
  }): Promise<User> {
    return prisma.user.create({ data });
  }

  findByEmail(email: string): Promise<User | null> {
    return prisma.user.findUnique({ where: { email } });
  }

  listAll(): Promise<User[]> {
    return prisma.user.findMany({ orderBy: { createdAt: 'desc' } });
  }

  listByInstitute(instituteId: string): Promise<User[]> {
    return prisma.user.findMany({ where: { instituteId }, orderBy: { createdAt: 'desc' } });
  }
}
