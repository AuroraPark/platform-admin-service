import { z } from 'zod';

export const fetchFlagsSchema = z.object({
  query: z.object({
    instituteId: z.string().uuid().optional()
  })
});

const baseCreateFlagSchema = z.object({
  key: z.string().min(1).max(100).regex(/^[a-z0-9-]+$/),
  name: z.string().min(1).max(200),
  description: z.string().max(1000).optional(),
  type: z.enum(['boolean', 'percentage', 'user_target']),
  enabled: z.boolean().default(false),
  percentage: z.number().int().min(0).max(100).optional(),
  targetUserIds: z.array(z.string()).optional()
});

export const createFlagSchema = z.object({
  body: baseCreateFlagSchema
    .refine((data) => data.type !== 'percentage' || data.percentage !== undefined, {
      message: 'percentage is required when type is "percentage"',
      path: ['percentage']
    })
    .refine((data) => data.type !== 'user_target' || (data.targetUserIds?.length ?? 0) > 0, {
      message: 'targetUserIds is required when type is "user_target"',
      path: ['targetUserIds']
    })
});

export const toggleFlagSchema = z.object({
  params: z.object({
    flagKey: z.string().min(1)
  }),
  body: z.object({
    instituteId: z.string().uuid(),
    enabled: z.boolean()
  })
});

export const updateFlagSchema = z.object({
  params: z.object({
    flagKey: z.string().min(1)
  }),
  body: z.object({
    name: z.string().min(1).max(200).optional(),
    description: z.string().max(1000).optional(),
    enabled: z.boolean().optional(),
    percentage: z.number().int().min(0).max(100).optional(),
    targetUserIds: z.array(z.string()).optional(),
    instituteId: z.string().uuid().optional()
  }).refine(
    (data) =>
      data.name !== undefined ||
      data.description !== undefined ||
      data.enabled !== undefined ||
      data.percentage !== undefined ||
      data.targetUserIds !== undefined,
    { message: 'At least one updatable field is required' }
  )
});
