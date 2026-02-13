import { Role, StudentTrack } from '@prisma/client';
import { AppError } from '../../shared/errors/app.error';
import { AnalyticsRepository } from './analytics.repository';

interface Actor {
  role: Role;
  instituteId: string | null;
}

interface StudentStatisticsResponse {
  totalStudents: number;
  activeToday: number;
  avgFocusScore: number;
  weeklyAttendance: number[];
  completionRateByTrack: Array<{
    track: string;
    percentage: number;
  }>;
}

interface MonitoringItem {
  studentId: string;
  studentName: string;
  status: 'focused' | 'distracted' | 'offline';
  focusScore: number;
  lastSeen: string;
}

const TRACK_LABELS: Record<StudentTrack, string> = {
  STEM: 'STEM',
  LANGUAGE: 'Language',
  ARTS: 'Arts',
  SPORTS: 'Sports'
};

const TRACK_ORDER: StudentTrack[] = ['STEM', 'LANGUAGE', 'ARTS', 'SPORTS'];

function startOfDay(date: Date): Date {
  const next = new Date(date);
  next.setHours(0, 0, 0, 0);
  return next;
}

function addDays(date: Date, days: number): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

function roundPercentage(value: number): number {
  return Math.max(0, Math.min(100, Math.round(value)));
}

export class AnalyticsService {
  constructor(private readonly repository: AnalyticsRepository) {}

  private resolveInstituteScope(actor: Actor, requestedInstituteId?: string): string | undefined {
    if (actor.role === Role.INSTITUTE_ADMIN) {
      if (!actor.instituteId) {
        throw new AppError('Institute admin is not mapped to an institute', 422);
      }
      return actor.instituteId;
    }

    return requestedInstituteId;
  }

  async getStudentStatistics(actor: Actor, instituteId?: string): Promise<StudentStatisticsResponse> {
    const scopeInstituteId = this.resolveInstituteScope(actor, instituteId);
    const studentWhere = {
      ...(scopeInstituteId ? { instituteId: scopeInstituteId } : {}),
      isActive: true
    };

    const todayStart = startOfDay(new Date());
    const tomorrowStart = addDays(todayStart, 1);

    const [totalStudents, activeToday, avgFocusScoreRaw, trackAverages] = await Promise.all([
      this.repository.countStudents(studentWhere),
      this.repository.countDistinctActiveStudents(todayStart, tomorrowStart, scopeInstituteId),
      this.repository.averageFocusScore(todayStart, tomorrowStart, scopeInstituteId),
      this.repository.getTrackAverages(studentWhere)
    ]);

    const trackAverageMap = new Map(trackAverages.map((item) => [item.track, item._avg.completionRate ?? 0]));
    const completionRateByTrack = TRACK_ORDER.map((track) => ({
      track: TRACK_LABELS[track],
      percentage: roundPercentage(trackAverageMap.get(track) ?? 0)
    }));

    const weeklyAttendance: number[] = [];

    for (let offset = 6; offset >= 0; offset -= 1) {
      const dayStart = addDays(todayStart, -offset);
      const dayEnd = addDays(dayStart, 1);
      const attendedCount = await this.repository.countDistinctAttendedStudents(dayStart, dayEnd, scopeInstituteId);
      const percent = totalStudents === 0 ? 0 : roundPercentage((attendedCount / totalStudents) * 100);
      weeklyAttendance.push(percent);
    }

    return {
      totalStudents,
      activeToday,
      avgFocusScore: roundPercentage(avgFocusScoreRaw ?? 0),
      weeklyAttendance,
      completionRateByTrack
    };
  }

  async getMonitoring(actor: Actor, instituteId?: string, limit = 30): Promise<MonitoringItem[]> {
    const scopeInstituteId = this.resolveInstituteScope(actor, instituteId);
    const rows = await this.repository.listMonitoringRows({
      instituteId: scopeInstituteId,
      limit
    });

    return rows.map((student) => {
      const latest = student.focusLogs[0];
      const status = (latest?.status.toLowerCase() ?? 'offline') as MonitoringItem['status'];

      return {
        studentId: student.studentCode,
        studentName: student.name,
        status,
        focusScore: latest?.focusScore ?? 0,
        lastSeen: (latest?.recordedAt ?? student.updatedAt).toISOString()
      };
    });
  }
}
