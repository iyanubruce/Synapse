import z from 'zod';
const validFunctions = ['createAccount', 'getBalance', 'listTransactions'];

export const AssignFunctionToProviderSchema = {
  params: z.object({
    providerId: z.string()
  }),
  body: z.object({
    functionId: z.enum(validFunctions)
  })
};
