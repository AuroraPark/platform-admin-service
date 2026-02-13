import { z } from 'zod';

export const createStudentSchema = z.object({
  body: z.object({
    instituteId: z.string().uuid().optional(),
    studentCode: z.string().min(1).max(100),
    name: z.string().min(2).max(100),
    track: z.enum(['STEM', 'LANGUAGE', 'ARTS', 'SPORTS']),
    completionRate: z.number().int().min(0).max(100).optional(),
    isActive: z.boolean().optional()
  })
});
