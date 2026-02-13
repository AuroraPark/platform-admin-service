import { z } from 'zod';

export const listAuditSchema = z.object({
  query: z.object({
    page: z.string().optional(),
    limit: z.string().optional()
  })
});

export const listAuditByFlagSchema = z.object({
  params: z.object({
    flagKey: z.string().min(1)
  }),
  query: z.object({
    page: z.string().optional(),
    limit: z.string().optional()
  })
});
