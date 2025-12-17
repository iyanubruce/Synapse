import { z } from 'zod';

export const listVirtualAccountsSchema = z.object({
  query: z.object({
    provider: z.string().min(1),
    limit: z.coerce.number().int().min(1).max(100).optional(),
    offset: z.coerce.number().int().min(0).optional()
  })
});

export const getVirtualAccountSchema = z.object({
  params: z.object({
    accountId: z.string().min(1)
  }),
  query: z.object({
    provider: z.string().min(1)
  })
});

export const createVirtualAccountSchema = z.object({
  params: z.object({
    userId: z.string().min(1)
  }),
  query: z.object({
    provider: z.string().min(1)
  }),
  body: z.object({
    currency: z.string().min(1),
    accountName: z.string().optional(),
    reference: z.string().optional()
  })
});

export const updateVirtualAccountSchema = z.object({
  params: z.object({
    accountId: z.string().min(1)
  }),
  query: z.object({
    provider: z.string().min(1)
  }),
  body: z.record(z.string(), z.any())
});

export const accountIdParamsSchema = z.object({
  params: z.object({
    accountId: z.string().min(1)
  }),
  query: z.object({
    provider: z.string().min(1)
  })
});

export const listVirtualAccountTransactionsSchema = z.object({
  query: z.object({
    provider: z.string().min(1),
    limit: z.coerce.number().int().min(1).max(100).optional(),
    offset: z.coerce.number().int().min(0).optional()
  })
});
