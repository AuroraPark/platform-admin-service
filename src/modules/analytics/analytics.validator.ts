import { z } from 'zod';

export const studentStatisticsQuerySchema = z.object({
  query: z.object({
    instituteId: z.string().uuid().optional()
  })
});

export const monitoringQuerySchema = z.object({
  query: z.object({
    instituteId: z.string().uuid().optional(),
    limit: z.coerce.number().int().min(1).max(200).optional()
  })
});
