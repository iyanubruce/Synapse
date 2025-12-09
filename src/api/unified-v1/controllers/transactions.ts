import * as UnifiedTypes from '../../../interfaces/unified';
import { getProviderAdapter } from '../../../helpers/adapters/providerAdapter';

export const getAllTransactions = async (
  workspaceId: string,
  provider: string,
  filters?: UnifiedTypes.ListTransactionsRequestData
) => {
  const adapter = getProviderAdapter(provider);
  return await adapter.getAllTransactions(workspaceId, filters);
};

export const getTransaction = async (workspaceId: string, provider: string, transactionId: string) => {
  const adapter = getProviderAdapter(provider);
  return await adapter.getTransaction(workspaceId, transactionId);
};

export const createCryptoTransfer = async (
  workspaceId: string,
  provider: string,
  data: UnifiedTypes.CreateCryptoTransferInput
) => {
  const adapter = getProviderAdapter(provider);
  return await adapter.createCryptoTransfer(workspaceId, data);
};

export const createBatchCryptoTransfer = async (
  workspaceId: string,
  provider: string,
  data: UnifiedTypes.CreateBatchCryptoTransferInput
) => {
  const adapter = getProviderAdapter(provider);
  return await adapter.createBatchCryptoTransfer(workspaceId, data);
};
