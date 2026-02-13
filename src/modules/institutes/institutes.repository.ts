import { Institute } from '@prisma/client';
import { prisma } from '../../infrastructure/database/prisma.client';

export class InstituteRepository {
  create(data: { name: string; code: string; planType: 'basic' | 'premium' }): Promise<Institute> {
    return prisma.institute.create({ data: data as never });
  }

  findByCode(code: string): Promise<Institute | null> {
    return prisma.institute.findUnique({ where: { code } });
  }

  findById(id: string): Promise<Institute | null> {
    return prisma.institute.findUnique({ where: { id } });
  }

  list(): Promise<Institute[]> {
    return prisma.institute.findMany({ orderBy: { createdAt: 'desc' } });
  }

  update(
    id: string,
    data: { name?: string; code?: string; isActive?: boolean; planType?: 'basic' | 'premium' }
  ): Promise<Institute> {
    return prisma.institute.update({ where: { id }, data: data as never });
  }

  delete(id: string): Promise<Institute> {
    return prisma.institute.delete({ where: { id } });
  }
}
