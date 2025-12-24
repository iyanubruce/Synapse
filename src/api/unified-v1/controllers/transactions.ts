import * as UnifiedTypes from '../../../interfaces/unified';
import { getProviderAdapter } from '../../../helpers/adapters/providerAdapter';
import { getSandboxProviderAdapter } from '../../../helpers/adapters/sandbox/providerAdapter';
export const getAllTransactions = async (
  workspaceId: string,
  provider: string,
  environment: string,
  filters?: UnifiedTypes.ListTransactionsRequestData
) => {
  const adapter = environment === 'sandbox' ? getSandboxProviderAdapter(provider) : getProviderAdapter(provider);
  return await adapter.getAllTransactions(workspaceId, filters);
};

export const getTransaction = async (workspaceId: string, provider: string, transactionId: string, environment: string) => {
  const adapter = environment === 'sandbox' ? getSandboxProviderAdapter(provider) : getProviderAdapter(provider);
  return await adapter.getTransaction(workspaceId, transactionId);
};

export const createCryptoTransfer = async (
  workspaceId: string,
  provider: string,
  data: UnifiedTypes.CreateCryptoTransferInput,
  environment: string
) => {
  const adapter = environment === 'sandbox' ? getSandboxProviderAdapter(provider) : getProviderAdapter(provider);
  return await adapter.createCryptoTransfer(workspaceId, data);
};

export const createBatchCryptoTransfer = async (
  workspaceId: string,
  provider: string,
  data: UnifiedTypes.CreateBatchCryptoTransferInput,
  environment: string
) => {
  const adapter = environment === 'sandbox' ? getSandboxProviderAdapter(provider) : getProviderAdapter(provider);
  return await adapter.createBatchCryptoTransfer(workspaceId, data);
};
