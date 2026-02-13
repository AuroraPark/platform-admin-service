import { MonitoringStatus, Prisma } from '@prisma/client';
import { prisma } from '../../infrastructure/database/prisma.client';

export class AnalyticsRepository {
  countStudents(where: Prisma.StudentWhereInput): Promise<number> {
    return prisma.student.count({ where });
  }

  getTrackAverages(where: Prisma.StudentWhereInput) {
    return prisma.student.groupBy({
      by: ['track'],
      where,
      _avg: {
        completionRate: true
      }
    });
  }

  countDistinctActiveStudents(start: Date, end: Date, instituteId?: string): Promise<number> {
    return prisma.studentFocusLog
      .findMany({
        where: {
          recordedAt: {
            gte: start,
            lt: end
          },
          status: {
            in: [MonitoringStatus.FOCUSED, MonitoringStatus.DISTRACTED]
          },
          student: instituteId
            ? {
                instituteId,
                isActive: true
              }
            : {
                isActive: true
              }
        },
        distinct: ['studentId'],
        select: {
          studentId: true
        }
      })
      .then((rows) => rows.length);
  }

  averageFocusScore(start: Date, end: Date, instituteId?: string): Promise<number | null> {
    return prisma.studentFocusLog
      .aggregate({
        where: {
          recordedAt: {
            gte: start,
            lt: end
          },
          status: {
            in: [MonitoringStatus.FOCUSED, MonitoringStatus.DISTRACTED]
          },
          student: instituteId
            ? {
                instituteId,
                isActive: true
              }
            : {
                isActive: true
              }
        },
        _avg: {
          focusScore: true
        }
      })
      .then((result) => result._avg.focusScore ?? null);
  }

  countDistinctAttendedStudents(start: Date, end: Date, instituteId?: string): Promise<number> {
    return prisma.studentFocusLog
      .findMany({
        where: {
          recordedAt: {
            gte: start,
            lt: end
          },
          attended: true,
          student: instituteId
            ? {
                instituteId,
                isActive: true
              }
            : {
                isActive: true
              }
        },
        distinct: ['studentId'],
        select: {
          studentId: true
        }
      })
      .then((rows) => rows.length);
  }

  listMonitoringRows(args: { instituteId?: string; limit: number }) {
    return prisma.student.findMany({
      where: {
        ...(args.instituteId ? { instituteId: args.instituteId } : {}),
        isActive: true
      },
      include: {
        focusLogs: {
          orderBy: {
            recordedAt: 'desc'
          },
          take: 1
        }
      },
      orderBy: {
        updatedAt: 'desc'
      },
      take: args.limit
    });
  }
}
