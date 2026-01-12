import z from 'zod';

export const submitWebhookUrlSchema = {
  body: z.object({
    environment: z.enum(['sandbox', 'production'], 'Invalid environment').default('production'),
    webhookUrl: z.string('Invalid URL format')
  })
};
