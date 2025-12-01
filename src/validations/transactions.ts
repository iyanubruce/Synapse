import { z } from 'zod';

export const GetAllTransactionsSchema = {
  query: z.object({
    page: z.coerce.number().int().min(1).optional(),
    perPage: z.coerce.number().int().min(1).max(100).optional(),
    limit: z.coerce.number().int().min(1).max(500).optional(),
    skip: z.coerce.number().int().min(0).optional(),
    transactionCategory: z
      .enum([
        'crypto_transfer',
        'batch_crypto_transfer',
        'card_transaction',
        'transfer',
        'deposit',
        'withdrawal',
        'payout',
        'all'
      ])
      .optional(),
    userId: z.string().optional(),
    accountId: z.string().optional(),
    cardId: z.string().optional(),
    status: z.string().optional(),
    transactionType: z.enum(['credit', 'debit']).optional(),
    currency: z.string().optional(),
    from: z.string().optional(),
    to: z.string().optional(),
    createdBefore: z.string().optional(),
    createdAfter: z.string().optional(),
    chain: z.string().optional(),
    kind: z.string().optional(),
    linkedTransactionId: z.string().optional()
  })
};

export const GetTransactionSchema = {
  params: z.object({
    transactionId: z.string().min(1)
  })
};

export const CreateCryptoTransferSchema = {
  body: z.object({
    requestId: z.string().min(1),
    currency: z.string().min(1),
    amount: z.number().positive(),
    chain: z.string().min(1),
    source: z.object({
      userId: z.string().min(1)
    }),
    destination: z
      .object({
        userId: z.string().optional(),
        walletAddress: z.string().optional()
      })
      .refine((data) => data.userId || data.walletAddress, {
        message: 'Either userId or walletAddress must be provided'
      }),
    fee: z
      .object({
        type: z.string(),
        value: z.number()
      })
      .optional(),
    requireApproval: z.boolean().optional()
  })
};

export const CreateBatchCryptoTransferSchema = {
  body: z.object({
    requestId: z.string().min(1),
    currency: z.string().min(1),
    chain: z.string().min(1),
    source: z.object({
      userId: z.string().min(1)
    }),
    destination: z.object({
      batch: z
        .array(
          z
            .object({
              userId: z.string().optional(),
              walletAddress: z.string().optional(),
              amount: z.string().min(1)
            })
            .refine((data) => data.userId || data.walletAddress, {
              message: 'Either userId or walletAddress must be provided for each batch item'
            })
        )
        .min(1)
    }),
    requireApproval: z.boolean().optional()
  })
};
