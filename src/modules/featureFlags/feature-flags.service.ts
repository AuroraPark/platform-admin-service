import { Role } from '@prisma/client';
import axios from 'axios';
import { AppError } from '../../shared/errors/app.error';
import { featureFlagClient } from '../../infrastructure/http/featureFlag.client';
import { FeatureFlagRepository } from './feature-flags.repository';
import { env } from '../../config/env';

interface Actor {
  userId: string;
  role: Role;
  instituteId: string | null;
  accessToken: string;
}

interface ExternalFlag {
  key: string;
  type: 'boolean' | 'percentage' | 'user_target';
  enabled: boolean;
  targetUserIds?: string[];
  [key: string]: unknown;
}

interface ToggleInput {
  instituteId: string;
  flagKey: string;
  enabled: boolean;
}

interface UpdateInput {
  flagKey: string;
  name?: string;
  description?: string;
  enabled?: boolean;
  percentage?: number;
  targetUserIds?: string[];
}

export class FeatureFlagService {
  constructor(private readonly repository: FeatureFlagRepository) {}

  private async getFeatureFlagAccessToken(): Promise<string> {
    if (!env.FEATURE_FLAG_ADMIN_EMAIL || !env.FEATURE_FLAG_ADMIN_PASSWORD) {
      throw new AppError(
        'Feature Flag admin credentials are not configured. Set FEATURE_FLAG_ADMIN_EMAIL and FEATURE_FLAG_ADMIN_PASSWORD.',
        500
      );
    }

    try {
      const response = await featureFlagClient.post('/api/v1/auth/login', {
        email: env.FEATURE_FLAG_ADMIN_EMAIL,
        password: env.FEATURE_FLAG_ADMIN_PASSWORD
      });

      const payload = response.data;
      const token = payload?.data?.accessToken ?? payload?.accessToken;
      if (!token || typeof token !== 'string') {
        throw new Error('accessToken missing in feature-flag-api login response');
      }
      return token;
    } catch (error) {
      throw this.toGatewayError(error);
    }
  }

  private toGatewayError(error: unknown): AppError {
    if (axios.isAxiosError(error)) {
      const status = error.response?.status;
      const detail = typeof error.response?.data === 'string'
        ? error.response.data
        : JSON.stringify(error.response?.data ?? {});
      return new AppError(`External feature-flag API call failed (${status ?? 'no-status'}): ${detail}`, 502);
    }
    return new AppError('External feature-flag API call failed', 502);
  }

  private normalizeFlagsPayload(payload: unknown): ExternalFlag[] {
    const typed = payload as Record<string, unknown>;
    const data = typed?.data as Record<string, unknown> | undefined;
    const items = data?.items;

    if (Array.isArray(payload)) {
      return payload as ExternalFlag[];
    }

    if (Array.isArray(items)) {
      return items as ExternalFlag[];
    }

    if (Array.isArray(data)) {
      return data as ExternalFlag[];
    }

    if (Array.isArray(typed?.flags)) {
      return typed.flags as ExternalFlag[];
    }

    return [];
  }

  private normalizeFlagPayload(payload: unknown): ExternalFlag {
    const typed = payload as Record<string, unknown>;
    const data = typed?.data;
    const flag = (data ?? typed) as ExternalFlag;

    return {
      ...flag,
      targetUserIds: Array.isArray(flag.targetUserIds)
        ? flag.targetUserIds.map((item) => String(item))
        : []
    };
  }

  private mapToInstituteView(flag: ExternalFlag, instituteId: string): ExternalFlag {
    const targetUserIds = Array.isArray(flag.targetUserIds) ? flag.targetUserIds : [];

    if (flag.type === 'user_target') {
      const instituteEnabled = Boolean(flag.enabled) && targetUserIds.includes(instituteId);
      return {
        ...flag,
        enabled: instituteEnabled,
        targetUserIds,
        globalEnabled: Boolean(flag.enabled)
      };
    }

    return {
      ...flag,
      enabled: Boolean(flag.enabled),
      targetUserIds
    };
  }

  async createFlag(
    actor: Actor,
    input: {
      key: string;
      name: string;
      description?: string;
      type: 'boolean' | 'percentage' | 'user_target';
      enabled?: boolean;
      percentage?: number;
      targetUserIds?: string[];
    }
  ): Promise<ExternalFlag> {
    if (actor.role !== Role.PLATFORM_ADMIN) {
      throw new AppError('Only platform admin can create flags', 403);
    }

    try {
      const externalToken = await this.getFeatureFlagAccessToken();
      const response = await featureFlagClient.post('/api/v1/flags', input, {
        headers: {
          Authorization: `Bearer ${externalToken}`
        }
      });

      return this.normalizeFlagPayload(response.data);
    } catch (error) {
      throw this.toGatewayError(error);
    }
  }

  async fetchFlags(actor: Actor, instituteId?: string): Promise<{ instituteId: string; flags: ExternalFlag[] }> {
    const targetInstituteId = this.resolveInstituteId(actor, instituteId);

    const instituteExists = await this.repository.instituteExists(targetInstituteId);
    if (!instituteExists) {
      throw new AppError('Institute not found', 404);
    }

    try {
      const externalToken = await this.getFeatureFlagAccessToken();
      const response = await featureFlagClient.get('/api/v1/flags', {
        headers: {
          Authorization: `Bearer ${externalToken}`
        }
      });

      const externalFlags = this.normalizeFlagsPayload(response.data);
      const mappedFlags = externalFlags.map((flag) => this.mapToInstituteView(this.normalizeFlagPayload(flag), targetInstituteId));

      return { instituteId: targetInstituteId, flags: mappedFlags };
    } catch (error) {
      throw this.toGatewayError(error);
    }
  }

  async toggleFlag(actor: Actor, input: ToggleInput): Promise<{ instituteId: string; flagKey: string; enabled: boolean }> {
    if (actor.role !== Role.PLATFORM_ADMIN) {
      throw new AppError('Only platform admin can modify institute feature assignments', 403);
    }

    const instituteExists = await this.repository.instituteExists(input.instituteId);
    if (!instituteExists) {
      throw new AppError('Institute not found', 404);
    }

    try {
      const externalToken = await this.getFeatureFlagAccessToken();
      const response = await featureFlagClient.get(`/api/v1/flags/${input.flagKey}`, {
        headers: {
          Authorization: `Bearer ${externalToken}`
        }
      });

      const currentFlag = this.normalizeFlagPayload(response.data);
      if (currentFlag.type !== 'user_target') {
        throw new AppError(
          'Institute-level enable/disable currently supports only user_target flags. Use a user_target flag for institute rollout.',
          422
        );
      }

      const currentTargets = new Set((currentFlag.targetUserIds ?? []).map((value) => String(value)));
      if (input.enabled) {
        currentTargets.add(input.instituteId);
      } else {
        currentTargets.delete(input.instituteId);
      }

      const payload: Record<string, unknown> = {
        targetUserIds: Array.from(currentTargets)
      };

      if (input.enabled && !currentFlag.enabled) {
        payload.enabled = true;
      }

      await featureFlagClient.patch(`/api/v1/flags/${input.flagKey}`, payload, {
        headers: {
          Authorization: `Bearer ${externalToken}`
        }
      });

      return {
        instituteId: input.instituteId,
        flagKey: input.flagKey,
        enabled: input.enabled
      };
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      throw this.toGatewayError(error);
    }
  }

  async updateFlag(actor: Actor, input: UpdateInput): Promise<ExternalFlag> {
    if (actor.role !== Role.PLATFORM_ADMIN) {
      throw new AppError('Only platform admin can update flags', 403);
    }

    const payload: Record<string, unknown> = {};
    if (input.name !== undefined) payload.name = input.name;
    if (input.description !== undefined) payload.description = input.description;
    if (input.enabled !== undefined) payload.enabled = input.enabled;
    if (input.percentage !== undefined) payload.percentage = input.percentage;
    if (input.targetUserIds !== undefined) payload.targetUserIds = input.targetUserIds;

    try {
      const externalToken = await this.getFeatureFlagAccessToken();
      const response = await featureFlagClient.patch(`/api/v1/flags/${input.flagKey}`, payload, {
        headers: {
          Authorization: `Bearer ${externalToken}`
        }
      });

      return this.normalizeFlagPayload(response.data);
    } catch (error) {
      throw this.toGatewayError(error);
    }
  }

  private resolveInstituteId(actor: Actor, instituteId?: string): string {
    if (actor.role === Role.INSTITUTE_ADMIN) {
      if (!actor.instituteId) {
        throw new AppError('Institute admin is not mapped to institute', 422);
      }
      return actor.instituteId;
    }

    if (!instituteId) {
      throw new AppError('instituteId query is required for platform admin', 422);
    }

    return instituteId;
  }
}
