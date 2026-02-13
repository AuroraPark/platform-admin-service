import { Prisma, Student } from '@prisma/client';
import { prisma } from '../../infrastructure/database/prisma.client';

export class StudentRepository {
  create(data: Prisma.StudentUncheckedCreateInput): Promise<Student> {
    return prisma.student.create({ data });
  }

  findByInstituteAndCode(instituteId: string, studentCode: string): Promise<Student | null> {
    return prisma.student.findUnique({
      where: {
        instituteId_studentCode: {
          instituteId,
          studentCode
        }
      }
    });
  }

  findInstituteById(instituteId: string): Promise<{ id: string } | null> {
    return prisma.institute.findUnique({
      where: { id: instituteId },
      select: { id: true }
    });
  }
}
