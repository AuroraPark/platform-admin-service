import { Role, StudentTrack } from '@prisma/client';
import { AppError } from '../../shared/errors/app.error';
import { StudentRepository } from './students.repository';

interface Actor {
  role: Role;
  instituteId: string | null;
}

interface CreateStudentInput {
  instituteId?: string;
  studentCode: string;
  name: string;
  track: StudentTrack;
  completionRate?: number;
  isActive?: boolean;
}

export class StudentService {
  constructor(private readonly repository: StudentRepository) {}

  async create(input: CreateStudentInput, actor: Actor) {
    const scopedInstituteId =
      actor.role === Role.INSTITUTE_ADMIN ? actor.instituteId : input.instituteId;

    if (!scopedInstituteId) {
      throw new AppError('instituteId is required', 422);
    }

    const institute = await this.repository.findInstituteById(scopedInstituteId);
    if (!institute) {
      throw new AppError('Institute not found', 404);
    }

    const normalizedStudentCode = input.studentCode.trim();
    if (!normalizedStudentCode) {
      throw new AppError('studentCode is required', 422);
    }

    const normalizedName = input.name.trim();
    if (!normalizedName) {
      throw new AppError('name is required', 422);
    }

    const exists = await this.repository.findByInstituteAndCode(scopedInstituteId, normalizedStudentCode);
    if (exists) {
      throw new AppError('Student code already exists in this institute', 409);
    }

    return this.repository.create({
      instituteId: scopedInstituteId,
      studentCode: normalizedStudentCode,
      name: normalizedName,
      track: input.track,
      completionRate: input.completionRate ?? 0,
      isActive: input.isActive ?? true
    });
  }
}
