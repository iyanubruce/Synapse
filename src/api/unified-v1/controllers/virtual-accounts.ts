import { HifiBridgeAdapter } from '../../../helpers/adapters/HifiBridgeAdapter';
import { GraphAdapter } from '../../../helpers/adapters/GraphAdapter';
import { BrailsAdapter } from '../../../helpers/adapters/BrailsAdapter';
import { IProviderAdapter } from '../../../helpers/adapters/IProviderAdapter';
import { BadRequestError } from '../../../errors';
import * as UnifiedTypes from '../../../interfaces/unified';
import { getProviderAdapter } from '../../../helpers/adapters/providerAdapter';
import { getSandboxProviderAdapter } from '../../../helpers/adapters/sandbox/providerAdapter';
import { en } from 'zod/v4/locales';

export const getAllVirtualAccounts = async (
  workspaceId: string,
  provider: string,
  environment: string,
  filters?: UnifiedTypes.ListVirtualAccountsRequestData
) => {
  const adapter = environment === 'sandbox' ? getSandboxProviderAdapter(provider) : getProviderAdapter(provider);
  return await adapter.getAllVirtualAccounts(workspaceId, filters);
};

export const getVirtualAccount = async (workspaceId: string, provider: string, accountId: string, environment: string) => {
  const adapter = environment === 'sandbox' ? getSandboxProviderAdapter(provider) : getProviderAdapter(provider);
  return await adapter.getVirtualAccount(workspaceId, accountId);
};

export const createVirtualAccount = async (
  workspaceId: string,
  provider: string,
  userId: string,
  data: UnifiedTypes.CreateVirtualAccountInput,
  environment: string
) => {
  const adapter = environment === 'sandbox' ? getSandboxProviderAdapter(provider) : getProviderAdapter(provider);
  return await adapter.createVirtualAccount(workspaceId, userId, data);
};

export const createUserAndVirtualAccount = async (
  workspaceId: string,
  provider: string,
  data: UnifiedTypes.CreateVirtualAccountInput,
  environment: string
) => {
  const adapter = environment === 'sandbox' ? getSandboxProviderAdapter(provider) : getProviderAdapter(provider);
  return await adapter.createUserAndVirtualAccount(workspaceId, data);
};
export const updateVirtualAccount = async (
  workspaceId: string,
  provider: string,
  accountId: string,
  data: Partial<UnifiedTypes.UnifiedVirtualAccount>,
  environment: string
) => {
  const adapter = environment === 'sandbox' ? getSandboxProviderAdapter(provider) : getProviderAdapter(provider);
  return await adapter.updateVirtualAccount(workspaceId, accountId, data);
};

export const deactivateVirtualAccount = async (workspaceId: string, provider: string, accountId: string, environment: string) => {
  const adapter = environment === 'sandbox' ? getSandboxProviderAdapter(provider) : getProviderAdapter(provider);
  return await adapter.deactivateVirtualAccount(workspaceId, accountId);
};

export const reactivateVirtualAccount = async (workspaceId: string, provider: string, accountId: string, environment: string) => {
  const adapter = environment === 'sandbox' ? getSandboxProviderAdapter(provider) : getProviderAdapter(provider);
  return await adapter.reactivateVirtualAccount(workspaceId, accountId);
};

//sandbox only
export const simulateDepositToVirtualAccount = async (
  workspaceId: string,
  provider: string,
  accountId: string,
  amount: number,
  environment: string
) => {
  if (environment !== 'sandbox') {
    throw new BadRequestError('Simulate deposit is only available in sandbox environment');
  }
  const adapter = environment === 'sandbox' ? getSandboxProviderAdapter(provider) : getProviderAdapter(provider);
  return await adapter.simulateDepositToVirtualAccount(workspaceId, accountId, amount);
};

export const getAllVirtualAccountTransactions = async (
  workspaceId: string,
  provider: string,
  data: UnifiedTypes.ListVirtualAccountTransactionsRequestData,
  environment: string
) => {
  const adapter = environment === 'sandbox' ? getSandboxProviderAdapter(provider) : getProviderAdapter(provider);
  return await adapter.getAllVirtualAccountTransactions(workspaceId, data);
};
