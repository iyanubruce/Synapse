import { z } from 'zod';

export const convertCurrencySchema = {
  body: z.object({
    amountInFromCurrency: z.number().min(1, 'Amount must be at least 1 cent'),
    fromCurrency: z.string().length(3, 'From currency must be a 3-letter ISO code'),
    targetCurrency: z.string().length(3, 'Target currency must be a 3-letter ISO code')
  })
};

export const getExchangeRateSchema = {
  query: z.object({
    fromCurrency: z.string().length(3, 'From currency must be a 3-letter ISO code'),
    targetCurrency: z.string().length(3, 'Target currency must be a 3-letter ISO code')
  })
};

export const getVirtualAccountByIdSchema = {
  params: z.object({
    id: z.string().length(3, 'Account ID must be a valid identifier')
  })
};
