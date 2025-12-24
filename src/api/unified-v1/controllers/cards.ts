import * as UnifiedTypes from '../../../interfaces/unified';
import { getProviderAdapter } from '../../../helpers/adapters/providerAdapter';
import { getSandboxProviderAdapter } from '../../../helpers/adapters/sandbox/providerAdapter';
export const createCard = async (
  workspaceId: string,
  provider: string,
  userId: string,
  data: UnifiedTypes.CreateCardInput,
  environment: string
) => {
  const adapter = environment === 'sandbox' ? getSandboxProviderAdapter(provider) : getProviderAdapter(provider);
  return await adapter.createCard(workspaceId, userId, data);
};

export const getCard = async (workspaceId: string, provider: string, cardId: string, environment: string) => {
  const adapter = environment === 'sandbox' ? getSandboxProviderAdapter(provider) : getProviderAdapter(provider);
  return await adapter.getCard(workspaceId, cardId);
};

export const listCards = async (
  workspaceId: string,
  provider: string,
  environment: string,
  filters?: UnifiedTypes.ListCardsRequestData
) => {
  const adapter = environment === 'sandbox' ? getSandboxProviderAdapter(provider) : getProviderAdapter(provider);
  return await adapter.listCards(workspaceId, filters);
};

export const fundCard = async (workspaceId: string, provider: string, data: UnifiedTypes.FundCardInput, environment: string) => {
  const adapter = environment === 'sandbox' ? getSandboxProviderAdapter(provider) : getProviderAdapter(provider);
  return await adapter.fundCard(workspaceId, data);
};

export const withdrawFromCard = async (
  workspaceId: string,
  provider: string,
  data: UnifiedTypes.WithdrawFromCardInput,
  environment: string
) => {
  const adapter = environment === 'sandbox' ? getSandboxProviderAdapter(provider) : getProviderAdapter(provider);
  return await adapter.withdrawFromCard(workspaceId, data);
};

export const freezeCard = async (workspaceId: string, provider: string, cardId: string, environment: string) => {
  const adapter = environment === 'sandbox' ? getSandboxProviderAdapter(provider) : getProviderAdapter(provider);
  return await adapter.freezeCard(workspaceId, cardId);
};

export const unfreezeCard = async (workspaceId: string, provider: string, cardId: string, environment: string) => {
  const adapter = environment === 'sandbox' ? getSandboxProviderAdapter(provider) : getProviderAdapter(provider);
  return await adapter.unfreezeCard(workspaceId, cardId);
};

export const updateSecureSettings = async (
  workspaceId: string,
  provider: string,
  cardId: string,
  data: UnifiedTypes.UpdateCardSecureSettingsInput,
  environment: string
) => {
  const adapter = environment === 'sandbox' ? getSandboxProviderAdapter(provider) : getProviderAdapter(provider);
  return await adapter.updateSecureSettings(workspaceId, cardId, data);
};

export const terminateCard = async (workspaceId: string, provider: string, cardId: string, environment: string) => {
  const adapter = environment === 'sandbox' ? getSandboxProviderAdapter(provider) : getProviderAdapter(provider);
  return await adapter.terminateCard(workspaceId, cardId);
};

// Card Users
export const registerVirtualCardUser = async (
  workspaceId: string,
  provider: string,
  data: UnifiedTypes.RegisterVirtualCardUserInput,
  environment: string
) => {
  const adapter = environment === 'sandbox' ? getSandboxProviderAdapter(provider) : getProviderAdapter(provider);
  return await adapter.registerVirtualCardUser(workspaceId, data);
};

export const listCardUsers = async (workspaceId: string, provider: string, environment: string) => {
  const adapter = environment === 'sandbox' ? getSandboxProviderAdapter(provider) : getProviderAdapter(provider);
  return await adapter.listCardUsers(workspaceId);
};

export const getCardUser = async (workspaceId: string, provider: string, cardUserId: string, environment: string) => {
  const adapter = environment === 'sandbox' ? getSandboxProviderAdapter(provider) : getProviderAdapter(provider);
  return await adapter.getCardUser(workspaceId, cardUserId);
};
