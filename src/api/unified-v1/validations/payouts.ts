import { z } from 'zod';

export const createPayoutDestinationSchema = z.object({
  params: z.object({
    userId: z.string().min(1)
  }),
  query: z.object({
    provider: z.string().min(1)
  }),
  body: z.object({
    accountNumber: z.string().min(1),
    bankCode: z.string().min(1),
    accountName: z.string().optional(),
    currency: z.string().optional()
  })
});

export const listPayoutDestinationsSchema = z.object({
  params: z.object({
    userId: z.string().min(1)
  }),
  query: z.object({
    provider: z.string().min(1),
    userId: z.string().optional()
  })
});

export const fetchPayoutDestinationSchema = z.object({
  params: z.object({
    userId: z.string().min(1),
    destinationId: z.string().min(1)
  }),
  query: z.object({
    provider: z.string().min(1)
  })
});

export const createPayoutSchema = z.object({
  params: z.object({
    userId: z.string().min(1)
  }),
  query: z.object({
    provider: z.string().min(1)
  }),
  body: z.object({
    amount: z.number().positive(),
    currency: z.string().min(1),
    destinationId: z.string().optional(),
    reference: z.string().optional()
  })
});

export const listPayoutsSchema = z.object({
  params: z.object({
    userId: z.string().min(1)
  }),
  query: z.object({
    provider: z.string().min(1),
    limit: z.coerce.number().int().min(1).max(100).optional(),
    offset: z.coerce.number().int().min(0).optional()
  })
});

export const fetchPayoutSchema = z.object({
  params: z.object({
    userId: z.string().min(1),
    payoutId: z.string().min(1)
  }),
  query: z.object({
    provider: z.string().min(1)
  })
});

export const finalizePayoutSchema = z.object({
  params: z.object({
    payoutId: z.string().min(1)
  }),
  query: z.object({
    provider: z.string().min(1)
  })
});

export const attachPayoutDocumentSchema = z.object({
  params: z.object({
    payoutId: z.string().min(1)
  }),
  query: z.object({
    provider: z.string().min(1)
  }),
  body: z.object({
    name: z.string().min(1),
    type: z.string().min(1)
  })
});

export const listOfframpsSchema = z.object({
  params: z.object({
    userId: z.string().min(1)
  }),
  query: z.object({
    provider: z.string().min(1),
    limit: z.coerce.number().int().min(1).max(100).optional(),
    offset: z.coerce.number().int().min(0).optional()
  })
});

export const retrieveOfframpSchema = z.object({
  params: z.object({
    userId: z.string().min(1),
    offrampId: z.string().min(1)
  }),
  query: z.object({
    provider: z.string().min(1)
  })
});

export const retrieveOfframpRateSchema = z.object({
  params: z.object({
    userId: z.string().min(1)
  }),
  query: z.object({
    provider: z.string().min(1)
  }),
  body: z.object({
    fromCurrency: z.string().min(1),
    toCurrency: z.string().min(1),
    amount: z.number().positive()
  })
});

export const createOfframpSchema = z.object({
  params: z.object({
    userId: z.string().min(1)
  }),
  query: z.object({
    provider: z.string().min(1)
  }),
  body: z.object({
    amount: z.number().positive(),
    currency: z.string().min(1),
    destinationId: z.string().optional()
  })
});

export const acceptOfframpQuoteSchema = z.object({
  params: z.object({
    userId: z.string().min(1),
    offrampId: z.string().min(1)
  }),
  query: z.object({
    provider: z.string().min(1)
  })
});

export const addBeneficiarySchema = z.object({
  params: z.object({
    userId: z.string().min(1)
  }),
  query: z.object({
    provider: z.string().min(1)
  }),
  body: z.object({
    name: z.string().min(1),
    accountNumber: z.string().min(1),
    bankCode: z.string().min(1),
    currency: z.string().optional()
  })
});

export const getBeneficiarySchema = z.object({
  params: z.object({
    userId: z.string().min(1),
    beneficiaryId: z.string().min(1)
  }),
  query: z.object({
    provider: z.string().min(1)
  })
});

export const listBeneficiariesSchema = z.object({
  params: z.object({
    userId: z.string().min(1)
  }),
  query: z.object({
    provider: z.string().min(1)
  })
});

export const listSupportedBanksSchema = z.object({
  params: z.object({
    countryCode: z.string().length(2).toUpperCase()
  }),
  query: z.object({
    provider: z.string().min(1),
    currency: z.string().min(1)
  })
});

export const getAllExchangeRatesSchema = z.object({
  query: z.object({
    provider: z.string().min(1)
  })
});

export const getExchangeRateByCurrencySchema = z.object({
  params: z.object({
    currency: z.string().min(1)
  }),
  query: z.object({
    provider: z.string().min(1),
    toCurrency: z.string().min(1)
  })
});
