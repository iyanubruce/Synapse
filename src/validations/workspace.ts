import z from 'zod';

export const submitWebhookUrlSchema = {
  body: z.object({
    webhookUrl: z.string('Invalid URL format')
  })
};
