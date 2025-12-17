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

// Wallet Balance
export const retrieveWalletBalance = async (
  workspaceId: string,
  provider: string,
  userId: string,
  chain?: string,
  currency?: string
) => {
  const adapter = getProviderAdapter(provider);
  return await adapter.retrieveWalletBalance(workspaceId, userId, chain, currency);
};

export const addWallets = async (workspaceId: string, provider: string, userId: string, chains: string[]) => {
  const adapter = getProviderAdapter(provider);
  return await adapter.addWallets(workspaceId, userId, chains);
};

// External Wallets
export const listExternalWallets = async (
  workspaceId: string,
  provider: string,
  userId: string,
  filters?: UnifiedTypes.ListExternalWalletsRequestData
) => {
  const adapter = getProviderAdapter(provider);
  return await adapter.listExternalWallets(workspaceId, userId, filters);
};

export const retrieveExternalWallet = async (workspaceId: string, provider: string, userId: string, externalWalletId: string) => {
  const adapter = getProviderAdapter(provider);
  return await adapter.retrieveExternalWallet(workspaceId, userId, externalWalletId);
};

export const createExternalWallet = async (
  workspaceId: string,
  provider: string,
  userId: string,
  data: { address: string; chain: string; name: string; referenceId: string }
) => {
  const adapter = getProviderAdapter(provider);
  return await adapter.createExternalWallet(workspaceId, userId, data);
};

// Wallet Deposits
export const listWalletDeposits = async (
  workspaceId: string,
  provider: string,
  userId: string,
  filters: UnifiedTypes.ListWalletDepositsRequestData
) => {
  const adapter = getProviderAdapter(provider);
  return await adapter.listWalletDeposits(workspaceId, userId, filters);
};

export const retrieveWalletDeposit = async (workspaceId: string, provider: string, userId: string, depositId: string) => {
  const adapter = getProviderAdapter(provider);
  return await adapter.retrieveWalletDeposit(workspaceId, userId, depositId);
};

// Wallet Accounts
export const listWalletAccounts = async (
  workspaceId: string,
  provider: string,
  filters?: UnifiedTypes.ListWalletAccountsRequestData
) => {
  const adapter = getProviderAdapter(provider);
  return await adapter.listWalletAccounts(workspaceId, filters);
};

export const fetchWalletAccount = async (workspaceId: string, provider: string, accountId: string) => {
  const adapter = getProviderAdapter(provider);
  return await adapter.fetchWalletAccount(workspaceId, accountId);
};

// Deposits
export const fetchDeposit = async (workspaceId: string, provider: string, depositId: string) => {
  const adapter = getProviderAdapter(provider);
  return await adapter.fetchDeposit(workspaceId, depositId);
};

export const listDeposits = async (workspaceId: string, provider: string, filters?: UnifiedTypes.ListDepositsRequestData) => {
  const adapter = getProviderAdapter(provider);
  return await adapter.listDeposits(workspaceId, filters);
};

export const mockDeposit = async (workspaceId: string, provider: string, data: UnifiedTypes.MockDepositInput) => {
  const adapter = getProviderAdapter(provider);
  return await adapter.mockDeposit(workspaceId, data);
};

// Brails Wallet
export const getWallets = async (workspaceId: string, provider: string) => {
  const adapter = getProviderAdapter(provider);
  return await adapter.getWallets(workspaceId);
};
