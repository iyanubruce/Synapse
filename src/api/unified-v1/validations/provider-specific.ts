import { z } from 'zod';

// HiFi Bridge - Transfer Approvals
export const listPendingTransferApprovalsSchema = z.object({
  query: z.object({
    provider: z.string().min(1),
    limit: z.coerce.number().int().min(1).max(100).optional(),
    offset: z.coerce.number().int().min(0).optional()
  })
});

export const getTransferApprovalSchema = z.object({
  params: z.object({
    approvalId: z.string().min(1)
  }),
  query: z.object({
    provider: z.string().min(1)
  })
});

export const approveTransferSchema = z.object({
  params: z.object({
    approvalId: z.string().min(1)
  }),
  query: z.object({
    provider: z.string().min(1)
  }),
  body: z.record(z.string(), z.any())
});

export const rejectTransferSchema = z.object({
  params: z.object({
    approvalId: z.string().min(1)
  }),
  query: z.object({
    provider: z.string().min(1)
  }),
  body: z.object({
    reason: z.string().optional()
  })
});

// HiFi Bridge - Settlement Rules
export const listSettlementRulesSchema = z.object({
  query: z.object({
    provider: z.string().min(1),
    limit: z.coerce.number().int().min(1).max(100).optional(),
    offset: z.coerce.number().int().min(0).optional()
  })
});

export const retrieveSettlementRuleSchema = z.object({
  params: z.object({
    ruleId: z.string().min(1)
  }),
  query: z.object({
    provider: z.string().min(1)
  })
});

export const createSettlementRuleSchema = z.object({
  query: z.object({
    provider: z.string().min(1)
  }),
  body: z.record(z.string(), z.any())
});

export const updateSettlementRuleSchema = z.object({
  params: z.object({
    ruleId: z.string().min(1)
  }),
  query: z.object({
    provider: z.string().min(1)
  }),
  body: z.record(z.string(), z.any())
});

export const applySettlementRuleSchema = z.object({
  params: z.object({
    ruleId: z.string().min(1)
  }),
  query: z.object({
    provider: z.string().min(1)
  }),
  body: z.object({
    userId: z.string().min(1),
    accountId: z.string().min(1)
  })
});

export const deleteSettlementRuleSchema = z.object({
  params: z.object({
    ruleId: z.string().min(1)
  }),
  query: z.object({
    provider: z.string().min(1)
  })
});

export const removeSettlementRuleSchema = z.object({
  params: z.object({
    ruleId: z.string().min(1)
  }),
  query: z.object({
    provider: z.string().min(1)
  }),
  body: z.object({
    userId: z.string().min(1),
    accountId: z.string().min(1)
  })
});

// HiFi Bridge - File Upload
export const uploadFileSchema = z.object({
  query: z.object({
    provider: z.string().min(1)
  })
});

// HiFi Bridge - TOS Link
export const generateTosLinkSchema = z.object({
  params: z.object({
    userId: z.string().min(1)
  }),
  query: z.object({
    provider: z.string().min(1)
  }),
  body: z.record(z.string(), z.any())
});

export const retrieveTosLinkStatusSchema = z.object({
  params: z.object({
    userId: z.string().min(1),
    tosLinkId: z.string().min(1)
  }),
  query: z.object({
    provider: z.string().min(1)
  })
});

// Graph - Banks
export const listBanksSchema = z.object({
  params: z.object({
    userId: z.string().min(1)
  }),
  query: z.object({
    provider: z.string().min(1)
  })
});

// Graph - Conversions
export const createConversionSchema = z.object({
  query: z.object({
    provider: z.string().min(1)
  }),
  body: z.record(z.string(), z.any())
});

export const fetchConversionSchema = z.object({
  params: z.object({
    conversionId: z.string().min(1)
  }),
  query: z.object({
    provider: z.string().min(1)
  })
});

// Graph - Addresses
export const createAddressSchema = z.object({
  query: z.object({
    provider: z.string().min(1)
  }),
  body: z.record(z.string(), z.any())
});

export const fetchAddressSchema = z.object({
  params: z.object({
    addressId: z.string().min(1)
  }),
  query: z.object({
    provider: z.string().min(1)
  })
});

export const listAddressesSchema = z.object({
  query: z.object({
    provider: z.string().min(1),
    limit: z.coerce.number().int().min(1).max(100).optional(),
    offset: z.coerce.number().int().min(0).optional()
  })
});
