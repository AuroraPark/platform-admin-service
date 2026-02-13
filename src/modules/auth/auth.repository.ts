import { Role, User } from '@prisma/client';
import { prisma } from '../../infrastructure/database/prisma.client';

export class AuthRepository {
  findByEmail(email: string): Promise<User | null> {
    return prisma.user.findUnique({ where: { email } });
  }

  countUsers(): Promise<number> {
    return prisma.user.count();
  }

  findById(userId: string): Promise<User | null> {
    return prisma.user.findUnique({ where: { id: userId } });
  }

  create(data: {
    email: string;
    name: string;
    passwordHash: string;
    role: Role;
    instituteId: string | null;
  }): Promise<User> {
    return prisma.user.create({ data });
  }
}
