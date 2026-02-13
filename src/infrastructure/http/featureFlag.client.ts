import axios, { AxiosInstance } from 'axios';
import { env } from '../../config/env';

const headers: Record<string, string> = {};
if (env.FEATURE_FLAG_API_KEY) {
  headers['Authorization'] = `Bearer ${env.FEATURE_FLAG_API_KEY}`;
}

const normalizedBaseUrl = env.FEATURE_FLAG_API_URL
  .replace(/\/+$/, '')
  .replace(/\/api\/v1$/i, '')
  .replace(/\/api$/i, '');

export const featureFlagClient: AxiosInstance = axios.create({
  baseURL: normalizedBaseUrl,
  timeout: 8000,
  headers
});
