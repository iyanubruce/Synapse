import { z } from 'zod';

export const listAllKycStatusesSchema = z.object({
  body: z.object({
    nextToken: z.string().optional(),
    maxResults: z.number().int().min(1).max(100).optional()
  })
});

export const userIdParamsSchema = z.object({
  params: z.object({
    userId: z.string().min(1)
  }),
  query: z.object({
    provider: z.string().min(1)
  })
});

export const kycRequirementsSchema = z.object({
  params: z.object({
    userId: z.string().min(1)
  }),
  query: z.object({
    provider: z.string().min(1),
    rails: z.enum(['CRYPTO', 'FIAT', 'CARD']).optional()
  })
});

export const updateKycSchema = z.object({
  params: z.object({
    userId: z.string().min(1)
  }),
  query: z.object({
    provider: z.string().min(1)
  }),
  body: z.record(z.string(), z.any())
});

export const submitKycSchema = z.object({
  params: z.object({
    userId: z.string().min(1)
  }),
  query: z.object({
    provider: z.string().min(1)
  }),
  body: z.object({
    idLevel: z.string().optional()
  })
});

export const upgradePersonKycSchema = z.object({
  params: z.object({
    userId: z.string().min(1)
  }),
  query: z.object({
    provider: z.string().min(1)
  }),
  body: z.record(z.string(), z.any())
});

export const countryCodeParamsSchema = z.object({
  params: z.object({
    countryCode: z.string().length(2).toUpperCase()
  }),
  query: z.object({
    provider: z.string().min(1)
  })
});
