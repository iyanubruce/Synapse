import { z } from 'zod';
import { ApiKeyType } from '../constants/api-key';

export const createApiKeySchema = {
  body: z.object({
    name: z.string().min(3).max(50),
    type: z.enum(ApiKeyType)
  })
};
export const decryptApiKeySchema = {
  body: z.object({
    incomingKey: z.string()
  })
};
export type CreateApiKeyInput = z.infer<typeof createApiKeySchema.body>;
