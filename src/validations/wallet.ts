import { z } from 'zod';

export const fundingPaymentSchema = {
  body: z.object({
    amount: z.number().min(1, 'Amount must be at least 1 cent'),
    currency: z.string().length(3, 'Currency must be a 3-letter ISO code').optional()
  })
};
