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

export const getAllVirtualAccounts = async (
  workspaceId: string,
  provider: string,
  filters?: UnifiedTypes.ListVirtualAccountsRequestData
) => {
  const adapter = getProviderAdapter(provider);
  return await adapter.getAllVirtualAccounts(workspaceId, filters);
};

export const getVirtualAccount = async (workspaceId: string, provider: string, accountId: string) => {
  const adapter = getProviderAdapter(provider);
  return await adapter.getVirtualAccount(workspaceId, accountId);
};

export const createVirtualAccount = async (
  workspaceId: string,
  provider: string,
  userId: string,
  data: UnifiedTypes.CreateVirtualAccountInput
) => {
  const adapter = getProviderAdapter(provider);
  return await adapter.createVirtualAccount(workspaceId, userId, data);
};

export const createUserAndVirtualAccount = async (
  workspaceId: string,
  provider: string,
  data: UnifiedTypes.CreateVirtualAccountInput
) => {
  const adapter = getProviderAdapter(provider);
  return await adapter.createUserAndVirtualAccount(workspaceId, data);
};
export const updateVirtualAccount = async (
  workspaceId: string,
  provider: string,
  accountId: string,
  data: Partial<UnifiedTypes.UnifiedVirtualAccount>
) => {
  const adapter = getProviderAdapter(provider);
  return await adapter.updateVirtualAccount(workspaceId, accountId, data);
};

export const deactivateVirtualAccount = async (workspaceId: string, provider: string, accountId: string) => {
  const adapter = getProviderAdapter(provider);
  return await adapter.deactivateVirtualAccount(workspaceId, accountId);
};

export const reactivateVirtualAccount = async (workspaceId: string, provider: string, accountId: string) => {
  const adapter = getProviderAdapter(provider);
  return await adapter.reactivateVirtualAccount(workspaceId, accountId);
};

//sandbox only
export const simulateDepositToVirtualAccount = async (
  workspaceId: string,
  provider: string,
  accountId: string,
  amount: number
) => {
  const adapter = getProviderAdapter(provider);
  return await adapter.simulateDepositToVirtualAccount(workspaceId, accountId, amount);
};

export const getAllVirtualAccountTransactions = async (
  workspaceId: string,
  provider: string,
  data: UnifiedTypes.ListVirtualAccountTransactionsRequestData
) => {
  const adapter = getProviderAdapter(provider);
  return await adapter.getAllVirtualAccountTransactions(workspaceId, data);
};
