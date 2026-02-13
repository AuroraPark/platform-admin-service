import { z } from 'zod';

export const createInstituteSchema = z.object({
  body: z.object({
    name: z.string().min(2),
    code: z.string().min(2).max(24),
    planType: z.enum(['basic', 'premium']).default('basic')
  })
});

export const updateInstituteSchema = z.object({
  params: z.object({
    id: z.string().uuid()
  }),
  body: z.object({
    name: z.string().min(2).optional(),
    code: z.string().min(2).max(24).optional(),
    planType: z.enum(['basic', 'premium']).optional(),
    isActive: z.boolean().optional()
  })
});

export const instituteIdParamSchema = z.object({
  params: z.object({
    id: z.string().uuid()
  })
});
