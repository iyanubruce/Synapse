import { z } from 'zod';

export const retrieveWalletBalanceSchema = z.object({
  params: z.object({
    userId: z.string().min(1)
  }),
  query: z.object({
    provider: z.string().min(1),
    chain: z.string().optional(),
    currency: z.string().optional()
  })
});

export const addWalletsSchema = z.object({
  params: z.object({
    userId: z.string().min(1)
  }),
  query: z.object({
    provider: z.string().min(1)
  }),
  body: z.object({
    chains: z.array(z.string()).optional()
  })
});

export const listExternalWalletsSchema = z.object({
  params: z.object({
    userId: z.string().min(1)
  }),
  query: z.object({
    provider: z.string().min(1),
    limit: z.coerce.number().int().min(1).max(100).optional(),
    offset: z.coerce.number().int().min(0).optional()
  })
});

export const retrieveExternalWalletSchema = z.object({
  params: z.object({
    userId: z.string().min(1),
    externalWalletId: z.string().min(1)
  }),
  query: z.object({
    provider: z.string().min(1)
  })
});

export const createExternalWalletSchema = z.object({
  params: z.object({
    userId: z.string().min(1)
  }),
  query: z.object({
    provider: z.string().min(1)
  }),
  body: z.object({
    address: z.string().min(1),
    chain: z.string().min(1),
    name: z.string().min(1),
    referenceId: z.string().min(1)
  })
});

export const listWalletDepositsSchema = z.object({
  params: z.object({
    userId: z.string().min(1)
  }),
  query: z.object({
    provider: z.string().min(1),
    limit: z.coerce.number().int().min(1).max(100).optional(),
    offset: z.coerce.number().int().min(0).optional()
  })
});

export const retrieveWalletDepositSchema = z.object({
  params: z.object({
    userId: z.string().min(1),
    depositId: z.string().min(1)
  }),
  query: z.object({
    provider: z.string().min(1)
  })
});

export const listWalletAccountsSchema = z.object({
  query: z.object({
    provider: z.string().min(1),
    limit: z.coerce.number().int().min(1).max(100).optional(),
    offset: z.coerce.number().int().min(0).optional()
  })
});

export const fetchWalletAccountSchema = z.object({
  params: z.object({
    accountId: z.string().min(1)
  }),
  query: z.object({
    provider: z.string().min(1)
  })
});

export const listDepositsSchema = z.object({
  query: z.object({
    provider: z.string().min(1),
    limit: z.coerce.number().int().min(1).max(100).optional(),
    offset: z.coerce.number().int().min(0).optional()
  })
});

export const fetchDepositSchema = z.object({
  params: z.object({
    depositId: z.string().min(1)
  }),
  query: z.object({
    provider: z.string().min(1)
  })
});

export const mockDepositSchema = z.object({
  query: z.object({
    provider: z.string().min(1)
  }),
  body: z.object({
    amount: z.number().positive(),
    currency: z.string().optional(),
    chain: z.string().optional()
  })
});

export const getWalletsSchema = z.object({
  query: z.object({
    provider: z.string().min(1)
  })
});
