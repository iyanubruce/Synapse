import { z } from 'zod';

export const listTransactionsSchema = z.object({
  query: z.object({
    provider: z.string().min(1),
    limit: z.coerce.number().int().min(1).max(100).optional(),
    offset: z.coerce.number().int().min(0).optional(),
    startDate: z.string().optional(),
    endDate: z.string().optional()
  })
});

export const getTransactionSchema = z.object({
  params: z.object({
    transactionId: z.string().min(1)
  }),
  query: z.object({
    provider: z.string().min(1)
  })
});

export const createCryptoTransferSchema = z.object({
  params: z.object({
    userId: z.string().min(1)
  }),
  query: z.object({
    provider: z.string().min(1)
  }),
  body: z.object({
    amount: z.number().positive(),
    currency: z.string().min(1),
    destinationAddress: z.string().min(1),
    chain: z.string().optional(),
    memo: z.string().optional()
  })
});

export const createBatchCryptoTransferSchema = z.object({
  params: z.object({
    userId: z.string().min(1)
  }),
  query: z.object({
    provider: z.string().min(1)
  }),
  body: z.object({
    transfers: z.array(
      z.object({
        amount: z.number().positive(),
        currency: z.string().min(1),
        destinationAddress: z.string().min(1),
        chain: z.string().optional()
      })
    )
  })
});
