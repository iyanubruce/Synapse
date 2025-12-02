import { z } from 'zod';

export const listBankAccountsSchema = z.object({
  query: z.object({
    provider: z.string().min(1),
    userId: z.string().optional(),
    limit: z.coerce.number().int().min(1).max(100).optional(),
    offset: z.coerce.number().int().min(0).optional()
  })
});

export const getBankAccountSchema = z.object({
  params: z.object({
    accountId: z.string().min(1)
  }),
  query: z.object({
    provider: z.string().min(1)
  })
});

export const createBankAccountSchema = z.object({
  params: z.object({
    userId: z.string().min(1)
  }),
  query: z.object({
    provider: z.string().min(1)
  }),
  body: z.object({
    accountNumber: z.string().optional(),
    routingNumber: z.string().optional(),
    bankCode: z.string().optional(),
    accountName: z.string().optional(),
    currency: z.string().optional(),
    country: z.string().optional()
  })
});

export const updateBankAccountSchema = z.object({
  params: z.object({
    accountId: z.string().min(1)
  }),
  query: z.object({
    provider: z.string().min(1)
  }),
  body: z.record(z.string(), z.any())
});

export const deleteBankAccountSchema = z.object({
  params: z.object({
    accountId: z.string().min(1)
  }),
  query: z.object({
    provider: z.string().min(1)
  })
});

export const addWhitelistAccountSchema = z.object({
  params: z.object({
    accountId: z.string().min(1)
  }),
  query: z.object({
    provider: z.string().min(1)
  }),
  body: z.object({
    whitelistAccounts: z.array(
      z.object({
        accountId: z.string().min(1)
      })
    )
  })
});

export const whitelistAccountIdSchema = z.object({
  params: z.object({
    accountId: z.string().min(1),
    whitelistAccountId: z.string().min(1)
  }),
  query: z.object({
    provider: z.string().min(1)
  })
});

export const resolveBankAccountSchema = z.object({
  query: z.object({
    provider: z.string().min(1)
  }),
  body: z.object({
    accountNumber: z.string().min(1),
    bankCode: z.string().min(1)
  })
});
