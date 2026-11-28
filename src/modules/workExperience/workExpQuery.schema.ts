import { z } from 'zod';

export const workExpQuerySchema = z.object({
  query: z.object({
    page: z.string().transform(Number).pipe(z.number().min(1)).optional().default(1),
    limit: z.string().transform(Number).pipe(z.number().min(1).max(100)).optional().default(10),
    search: z.string().optional(),
    orderBy: z.enum(['asc', 'desc']).optional().default('desc'),
    orderField: z.string().optional().default('createdAt'),
  }),
});