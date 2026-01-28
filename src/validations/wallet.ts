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
    from: z.string().length(3, 'From currency must be a 3-letter ISO code'),
    to: z.string().length(3, 'Target currency must be a 3-letter ISO code')
  })
};

export const getVirtualAccountByIdSchema = {
  params: z.object({
    id: z.string().min(6, 'Account ID is required')
  })
};
export const getWorkspaceTransactionHistorySchema = {
  query: z.object({
    limit: z.string().optional(),
    page: z.string().optional()
  })
};
export const getFinancialAccountTransactionHistorySchema = {
  params: z.object({
    id: z.string().min(6, 'Account ID is required')
  }),
  query: z.object({
    limit: z.string().optional(),
    page: z.string().optional()
  })
};
