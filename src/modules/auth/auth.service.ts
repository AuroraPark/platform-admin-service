import { Role } from '@prisma/client';
import { AppError } from '../../shared/errors/app.error';
import { comparePassword, hashPassword } from '../../shared/utils/password';
import { signToken } from '../../shared/utils/jwt';
import { AuthRepository } from './auth.repository';

interface RegisterInput {
  name: string;
  email: string;
  password: string;
  role?: Role;
  instituteId?: string | null;
}

interface AuthMeResponse {
  id: string;
  name: string;
  email: string;
  role: Role;
  instituteId: string | null;
}

export class AuthService {
  constructor(private readonly repository: AuthRepository) {}

  async register(input: RegisterInput): Promise<{ token: string }> {
    const existingUser = await this.repository.findByEmail(input.email);
    if (existingUser) {
      throw new AppError('Email already in use', 409);
    }

    const userCount = await this.repository.countUsers();
    const isBootstrap = userCount === 0;

    const role = isBootstrap ? input.role ?? Role.PLATFORM_ADMIN : Role.INSTITUTE_ADMIN;

    if (!isBootstrap && input.role === Role.PLATFORM_ADMIN) {
      throw new AppError('Platform admin registration is restricted', 403);
    }

    const instituteId = role === Role.PLATFORM_ADMIN ? null : input.instituteId ?? null;
    if (role === Role.INSTITUTE_ADMIN && !instituteId) {
      throw new AppError('Institute admin must be assigned to an institute', 422);
    }

    const passwordHash = await hashPassword(input.password);

    const user = await this.repository.create({
      name: input.name,
      email: input.email,
      passwordHash,
      role,
      instituteId
    });

    return {
      token: signToken({
        sub: user.id,
        role: user.role,
        instituteId: user.instituteId
      })
    };
  }

  async login(email: string, password: string): Promise<{ token: string }> {
    const user = await this.repository.findByEmail(email);
    if (!user) {
      throw new AppError('Invalid credentials', 401);
    }

    const isValidPassword = await comparePassword(password, user.passwordHash);
    if (!isValidPassword) {
      throw new AppError('Invalid credentials', 401);
    }

    return {
      token: signToken({
        sub: user.id,
        role: user.role,
        instituteId: user.instituteId
      })
    };
  }

  async me(userId: string): Promise<AuthMeResponse> {
    const user = await this.repository.findById(userId);
    if (!user) {
      throw new AppError('User not found', 404);
    }

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      instituteId: user.instituteId
    };
  }
}
