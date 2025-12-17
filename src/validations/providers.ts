import { z } from 'zod';

export const ConnectsProviderSchema = {
  params: z.object({
    providerId: z.string()
  })
};

export const DisconnectProviderSchema = {
  params: z.object({
    providerId: z.string()
  })
};
