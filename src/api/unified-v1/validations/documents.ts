import { z } from 'zod';

export const entityIdParamsSchema = z.object({
  params: z.object({
    entityId: z.string().min(1)
  }),
  query: z.object({
    provider: z.string().min(1)
  })
});

export const documentIdParamsSchema = z.object({
  params: z.object({
    entityId: z.string().min(1),
    documentId: z.string().min(1)
  }),
  query: z.object({
    provider: z.string().min(1)
  })
});

export const createDocumentSchema = z.object({
  params: z.object({
    entityId: z.string().min(1)
  }),
  query: z.object({
    provider: z.string().min(1)
  }),
  body: z.object({
    type: z.string().min(1),
    subType: z.string().optional(),
    name: z.string().optional(),
    url: z.string().url().optional(),
    description: z.string().optional(),
    issueDate: z.string().optional(),
    expiryDate: z.string().optional()
  })
});

export const updateDocumentSchema = z.object({
  params: z.object({
    documentId: z.string().min(1)
  }),
  query: z.object({
    provider: z.string().min(1)
  }),
  body: z.object({
    status: z.string().optional(),
    name: z.string().optional(),
    description: z.string().optional()
  })
});

export const deleteDocumentSchema = z.object({
  params: z.object({
    documentId: z.string().min(1)
  }),
  query: z.object({
    provider: z.string().min(1)
  })
});
