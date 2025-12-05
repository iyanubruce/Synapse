import { HifiBridgeAdapter } from '../../../helpers/adapters/HifiBridgeAdapter';
import { GraphAdapter } from '../../../helpers/adapters/GraphAdapter';
import { BrailsAdapter } from '../../../helpers/adapters/BrailsAdapter';
import { IProviderAdapter } from '../../../helpers/adapters/IProviderAdapter';
import { BadRequestError } from '../../../errors';
import * as UnifiedTypes from '../../../interfaces/unified';

const getProviderAdapter = (provider: string): IProviderAdapter => {
  switch (provider) {
    case 'hifi-bridge':
      return new HifiBridgeAdapter();
    case 'graph':
      return new GraphAdapter();
    case 'brails':
      return new BrailsAdapter();
    default:
      throw new BadRequestError('Invalid provider');
  }
};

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
