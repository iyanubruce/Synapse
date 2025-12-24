import { z } from 'zod';
export const getAllWorkspacesSchema = {
  query: z.object({
    page: z.string().optional(),
    limit: z.string().optional(),
    status: z.string().optional()
  })
};
