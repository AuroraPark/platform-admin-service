import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.string().default('4000').transform(Number),
  DATABASE_URL: z.string().min(1),
  JWT_SECRET: z.string().min(16),
  JWT_EXPIRES_IN: z.string().default('1d'),
  FEATURE_FLAG_API_URL: z.string().url(),
  FEATURE_FLAG_API_KEY: z.string().optional().default(''),
  FEATURE_FLAG_ADMIN_EMAIL: z.string().email().optional().default(''),
  FEATURE_FLAG_ADMIN_PASSWORD: z.string().optional().default('')
});

export const env = envSchema.parse(process.env);
