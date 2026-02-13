import { Role } from '@prisma/client';
import { AppError } from '../../shared/errors/app.error';
import { hashPassword } from '../../shared/utils/password';
import { UserRepository } from './users.repository';

interface Actor {
  role: Role;
  instituteId: string | null;
}

export class UserService {
  constructor(private readonly repository: UserRepository) {}

  async create(
    input: { name: string; email: string; password: string; role: Role; instituteId?: string | null },
    actor: Actor
  ) {
    const exists = await this.repository.findByEmail(input.email);
    if (exists) {
      throw new AppError('Email already in use', 409);
    }

    if (actor.role === Role.INSTITUTE_ADMIN) {
      if (input.role === Role.PLATFORM_ADMIN) {
        throw new AppError('Institute admins cannot create platform admins', 403);
      }

      if (!actor.instituteId) {
        throw new AppError('Institute admin is not mapped to institute', 422);
      }

      input.instituteId = actor.instituteId;
      input.role = Role.INSTITUTE_ADMIN;
    }

    if (input.role === Role.INSTITUTE_ADMIN && !input.instituteId) {
      throw new AppError('Institute admin must be assigned to an institute', 422);
    }

    if (input.role === Role.PLATFORM_ADMIN) {
      input.instituteId = null;
    }

    const passwordHash = await hashPassword(input.password);
    return this.repository.create({
      name: input.name,
      email: input.email,
      passwordHash,
      role: input.role,
      instituteId: input.instituteId ?? null
    });
  }

  async list(actor: Actor) {
    if (actor.role === Role.PLATFORM_ADMIN) {
      return this.repository.listAll();
    }

    if (!actor.instituteId) {
      throw new AppError('Institute admin is not mapped to institute', 422);
    }

    return this.repository.listByInstitute(actor.instituteId);
  }
}
