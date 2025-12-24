import { HifiBridgeAdapter } from '../../../helpers/adapters/HifiBridgeAdapter';
import { GraphAdapter } from '../../../helpers/adapters/GraphAdapter';
import { BrailsAdapter } from '../../../helpers/adapters/BrailsAdapter';
import { IProviderAdapter } from '../../../helpers/adapters/IProviderAdapter';
import { BadRequestError } from '../../../errors';
import * as UnifiedTypes from '../../../interfaces/unified';
import { getProviderAdapter } from '../../../helpers/adapters/providerAdapter';
import { getSandboxProviderAdapter } from '../../../helpers/adapters/sandbox/providerAdapter';
import * as GraphInterfaces from '../../../interfaces/graph';

export const listBankAccounts = async (
  workspaceId: string,
  provider: string,
  data: UnifiedTypes.ListBankAccountsRequestData,
  environment: string,
  userId?: string
) => {
  const adapter = environment === 'sandbox' ? getSandboxProviderAdapter(provider) : getProviderAdapter(provider);
  console.log('data in controller', data);
  return await adapter.listBankAccounts(workspaceId, data, userId);
};

export const getBankAccount = async (workspaceId: string, provider: string, accountId: string, environment: string) => {
  const adapter = environment === 'sandbox' ? getSandboxProviderAdapter(provider) : getProviderAdapter(provider);
  return await adapter.getBankAccount(workspaceId, accountId);
};
export const createBankAccount = async (
  workspaceId: string,
  provider: string,
  userId: string,
  data: any,
  environment: string
) => {
  const adapter = environment === 'sandbox' ? getSandboxProviderAdapter(provider) : getProviderAdapter(provider);
  return await adapter.createBankAccount(workspaceId, userId, data);
};

export const updateBankAccount = async (
  workspaceId: string,
  provider: string,
  accountId: string,
  data: Partial<UnifiedTypes.UnifiedBankAccount>,
  environment: string
) => {
  const adapter = environment === 'sandbox' ? getSandboxProviderAdapter(provider) : getProviderAdapter(provider);
  return await adapter.updateBankAccount(workspaceId, accountId, data);
};

export const deleteBankAccount = async (workspaceId: string, provider: string, accountId: string, environment: string) => {
  const adapter = environment === 'sandbox' ? getSandboxProviderAdapter(provider) : getProviderAdapter(provider);
  return await adapter.deleteBankAccount(workspaceId, accountId);
};

// Whitelist operations
export const addWhitelistAccount = async (
  workspaceId: string,
  provider: string,
  accountId: string,
  data: UnifiedTypes.AddWhitelistAccountsInput,
  environment: string
) => {
  const adapter = environment === 'sandbox' ? getSandboxProviderAdapter(provider) : getProviderAdapter(provider);
  return await adapter.addWhitelistAccount(workspaceId, accountId, data);
};

export const listWhitelistAccounts = async (workspaceId: string, provider: string, accountId: string, environment: string) => {
  const adapter = environment === 'sandbox' ? getSandboxProviderAdapter(provider) : getProviderAdapter(provider);
  return await adapter.listWhitelistAccounts(workspaceId, accountId);
};

export const removeWhitelistAccount = async (
  workspaceId: string,
  provider: string,
  accountId: string,
  whitelistAccountId: string,
  environment: string
) => {
  const adapter = environment === 'sandbox' ? getSandboxProviderAdapter(provider) : getProviderAdapter(provider);
  return await adapter.removeWhitelistAccount(workspaceId, accountId, whitelistAccountId);
};

export const clearWhitelistAccounts = async (workspaceId: string, provider: string, accountId: string, environment: string) => {
  const adapter = environment === 'sandbox' ? getSandboxProviderAdapter(provider) : getProviderAdapter(provider);
  return await adapter.clearWhitelistAccounts(workspaceId, accountId);
};

export const resolveBankAccount = async (
  provider: string,
  data: GraphInterfaces.ResolveBankAccountRequestData,
  environment: string
) => {
  const adapter = environment === 'sandbox' ? getSandboxProviderAdapter(provider) : getProviderAdapter(provider);
  return await adapter.resolveBankAccount(data);
};
