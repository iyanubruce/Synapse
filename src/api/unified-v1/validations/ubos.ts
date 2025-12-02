import { z } from 'zod';

export const listUboSchema = z.object({
  params: z.object({
    entityId: z.string().min(1)
  }),
  query: z.object({
    provider: z.string().min(1)
  })
});

export const fetchUboSchema = z.object({
  params: z.object({
    uboId: z.string().min(1)
  }),
  query: z.object({
    provider: z.string().min(1)
  })
});

export const createUboSchema = z.object({
  params: z.object({
    entityId: z.string().min(1)
  }),
  query: z.object({
    provider: z.string().min(1)
  }),
  body: z.object({
    firstName: z.string().min(1),
    lastName: z.string().min(1),
    dateOfBirth: z.string().optional(),
    email: z.string().email().optional(),
    phone: z.string().optional(),
    nationality: z.string().optional(),
    share: z.number().min(0).max(100).optional(),
    hasControl: z.boolean().optional(),
    isSigner: z.boolean().optional()
  })
});

export const updateUboSchema = z.object({
  params: z.object({
    uboId: z.string().min(1)
  }),
  query: z.object({
    provider: z.string().min(1)
  }),
  body: z.record(z.string(), z.any())
});

export const deleteUboSchema = z.object({
  params: z.object({
    uboId: z.string().min(1)
  }),
  query: z.object({
    provider: z.string().min(1)
  })
});
