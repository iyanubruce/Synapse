import z from 'zod';
export const validFunctions = [
  // 'user_management', // Must pick ONE - user IDs must be consistent
  'bank_accounts', // Must pick ONE - can't split account numbers
  'virtual_accounts', // Must pick ONE - routing conflicts
  'cards', // Must pick ONE - single card issuer
  'crypto_wallets', // Must pick ONE - wallet management
  'payouts', // Must pick ONE - different rails
  'offramps', // Must pick ONE - crypto→fiat
  'swaps' // Must pick ONE - different swap types
];

export const AssignFunctionToProviderSchema = {
  params: z.object({
    providerId: z.string()
  }),
  body: z.object({
    functionId: z.enum(validFunctions)
  })
};
