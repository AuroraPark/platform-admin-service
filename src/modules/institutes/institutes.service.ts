import { Role } from '@prisma/client';
import { AppError } from '../../shared/errors/app.error';
import { InstituteRepository } from './institutes.repository';

interface Actor {
  role: Role;
  instituteId: string | null;
}

export class InstituteService {
  constructor(private readonly repository: InstituteRepository) {}

  async create(
    name: string,
    code: string,
    planType: 'basic' | 'premium'
  ): Promise<{ id: string; name: string; code: string; planType: 'basic' | 'premium' }> {
    const exists = await this.repository.findByCode(code);
    if (exists) {
      throw new AppError('Institute code already exists', 409);
    }

    const institute = await this.repository.create({ name, code, planType });
    return {
      id: institute.id,
      name: institute.name,
      code: institute.code,
      planType: ((institute as unknown as { planType?: 'basic' | 'premium' }).planType ?? planType)
    };
  }

  async list(actor: Actor) {
    if (actor.role === Role.INSTITUTE_ADMIN) {
      if (!actor.instituteId) {
        throw new AppError('Institute admin is not mapped to an institute', 422);
      }
      const institute = await this.repository.findById(actor.instituteId);
      return institute ? [institute] : [];
    }

    return this.repository.list();
  }

  async update(
    id: string,
    payload: { name?: string; code?: string; planType?: 'basic' | 'premium'; isActive?: boolean },
    actor: Actor
  ) {
    const institute = await this.repository.findById(id);
    if (!institute) {
      throw new AppError('Institute not found', 404);
    }

    if (actor.role === Role.INSTITUTE_ADMIN && actor.instituteId !== id) {
      throw new AppError('You can only update your own institute', 403);
    }

    if (payload.code && payload.code !== institute.code) {
      const duplicate = await this.repository.findByCode(payload.code);
      if (duplicate) {
        throw new AppError('Institute code already exists', 409);
      }
    }

    return this.repository.update(id, payload);
  }

  async delete(id: string): Promise<void> {
    const institute = await this.repository.findById(id);
    if (!institute) {
      throw new AppError('Institute not found', 404);
    }

    await this.repository.delete(id);
  }
}
