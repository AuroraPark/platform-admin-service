import axios from 'axios';
import { AppError } from '../../shared/errors/app.error';
import { featureFlagClient } from '../../infrastructure/http/featureFlag.client';
import { env } from '../../config/env';

interface Pagination {
  page?: number;
  limit?: number;
}

export class AuditService {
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

  private normalizePayload(payload: unknown): unknown {
    const typed = payload as Record<string, unknown>;
    return typed?.data ?? payload;
  }

  async listAudit(params: Pagination): Promise<unknown> {
    try {
      const externalToken = await this.getFeatureFlagAccessToken();
      const response = await featureFlagClient.get('/api/v1/audit', {
        params,
        headers: {
          Authorization: `Bearer ${externalToken}`
        }
      });

      return this.normalizePayload(response.data);
    } catch (error) {
      throw this.toGatewayError(error);
    }
  }

  async listAuditByFlag(flagKey: string, params: Pagination): Promise<unknown> {
    try {
      const externalToken = await this.getFeatureFlagAccessToken();
      const response = await featureFlagClient.get(`/api/v1/flags/${flagKey}/audit`, {
        params,
        headers: {
          Authorization: `Bearer ${externalToken}`
        }
      });

      return this.normalizePayload(response.data);
    } catch (error) {
      throw this.toGatewayError(error);
    }
  }
}
