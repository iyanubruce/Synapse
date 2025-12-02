import { z } from 'zod';

export const listBridgingRequestsSchema = z.object({
  params: z.object({
    userId: z.string().min(1)
  }),
  query: z.object({
    provider: z.string().min(1),
    limit: z.coerce.number().int().min(1).max(100).optional(),
    offset: z.coerce.number().int().min(0).optional()
  })
});

export const retrieveBridgingRequestSchema = z.object({
  params: z.object({
    userId: z.string().min(1),
    bridgingRequestId: z.string().min(1)
  }),
  query: z.object({
    provider: z.string().min(1)
  })
});

export const createBridgingRequestSchema = z.object({
  params: z.object({
    userId: z.string().min(1)
  }),
  query: z.object({
    provider: z.string().min(1)
  }),
  body: z.object({
    amount: z.number().positive(),
    fromChain: z.string().min(1),
    toChain: z.string().min(1),
    currency: z.string().optional()
  })
});

export const acceptBridgingRequestSchema = z.object({
  params: z.object({
    userId: z.string().min(1),
    bridgingRequestId: z.string().min(1)
  }),
  query: z.object({
    provider: z.string().min(1)
  })
});

export const listSwapsSchema = z.object({
  params: z.object({
    userId: z.string().min(1)
  }),
  query: z.object({
    provider: z.string().min(1),
    limit: z.coerce.number().int().min(1).max(100).optional(),
    offset: z.coerce.number().int().min(0).optional()
  })
});

export const retrieveSwapSchema = z.object({
  params: z.object({
    userId: z.string().min(1),
    swapId: z.string().min(1)
  }),
  query: z.object({
    provider: z.string().min(1)
  })
});

export const createSwapSchema = z.object({
  params: z.object({
    userId: z.string().min(1)
  }),
  query: z.object({
    provider: z.string().min(1)
  }),
  body: z.object({
    amount: z.number().positive(),
    fromCurrency: z.string().min(1),
    toCurrency: z.string().min(1),
    chain: z.string().optional()
  })
});

export const acceptSwapSchema = z.object({
  params: z.object({
    userId: z.string().min(1),
    swapId: z.string().min(1)
  }),
  query: z.object({
    provider: z.string().min(1)
  })
});

export const initializeSwapSchema = z.object({
  query: z.object({
    provider: z.string().min(1)
  }),
  body: z.object({
    amount: z.number().positive(),
    fromCurrency: z.string().min(1),
    toCurrency: z.string().min(1)
  })
});

export const finalizeSwapSchema = z.object({
  query: z.object({
    provider: z.string().min(1)
  }),
  body: z.object({
    swapId: z.string().min(1)
  })
});
