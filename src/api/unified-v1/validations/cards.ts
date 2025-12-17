import { z } from 'zod';

export const listCardsSchema = z.object({
  query: z.object({
    provider: z.string().min(1),
    limit: z.coerce.number().int().min(1).max(100).optional(),
    offset: z.coerce.number().int().min(0).optional()
  })
});

export const getCardSchema = z.object({
  params: z.object({
    cardId: z.string().min(1)
  }),
  query: z.object({
    provider: z.string().min(1)
  })
});

export const createCardSchema = z.object({
  params: z.object({
    userId: z.string().min(1)
  }),
  query: z.object({
    provider: z.string().min(1)
  }),
  body: z.object({
    cardType: z.enum(['VIRTUAL', 'PHYSICAL']).optional(),
    currency: z.string().optional(),
    nameOnCard: z.string().optional()
  })
});

export const fundCardSchema = z.object({
  query: z.object({
    provider: z.string().min(1)
  }),
  body: z.object({
    cardId: z.string().min(1),
    amount: z.number().positive(),
    currency: z.string().optional()
  })
});

export const withdrawFromCardSchema = z.object({
  query: z.object({
    provider: z.string().min(1)
  }),
  body: z.object({
    cardId: z.string().min(1),
    amount: z.number().positive(),
    currency: z.string().optional()
  })
});

export const cardIdParamsSchema = z.object({
  params: z.object({
    cardId: z.string().min(1)
  }),
  query: z.object({
    provider: z.string().min(1)
  })
});

export const updateSecureSettingsSchema = z.object({
  params: z.object({
    cardId: z.string().min(1)
  }),
  query: z.object({
    provider: z.string().min(1)
  }),
  body: z.record(z.string(), z.any())
});

export const registerVirtualCardUserSchema = z.object({
  query: z.object({
    provider: z.string().min(1)
  }),
  body: z.object({
    userId: z.string().min(1),
    email: z.string().email().optional(),
    phone: z.string().optional()
  })
});

export const listCardUsersSchema = z.object({
  query: z.object({
    provider: z.string().min(1),
    limit: z.coerce.number().int().min(1).max(100).optional(),
    offset: z.coerce.number().int().min(0).optional()
  })
});

export const getCardUserSchema = z.object({
  params: z.object({
    cardUserId: z.string().min(1)
  }),
  query: z.object({
    provider: z.string().min(1)
  })
});
