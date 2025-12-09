import * as UnifiedTypes from '../../../interfaces/unified';
import { getProviderAdapter } from '../../../helpers/adapters/providerAdapter';

export const createCard = async (workspaceId: string, provider: string, userId: string, data: UnifiedTypes.CreateCardInput) => {
  const adapter = getProviderAdapter(provider);
  return await adapter.createCard(workspaceId, userId, data);
};

export const getCard = async (workspaceId: string, provider: string, cardId: string) => {
  const adapter = getProviderAdapter(provider);
  return await adapter.getCard(workspaceId, cardId);
};

export const listCards = async (workspaceId: string, provider: string, filters?: UnifiedTypes.ListCardsRequestData) => {
  const adapter = getProviderAdapter(provider);
  return await adapter.listCards(workspaceId, filters);
};

export const fundCard = async (workspaceId: string, provider: string, data: UnifiedTypes.FundCardInput) => {
  const adapter = getProviderAdapter(provider);
  return await adapter.fundCard(workspaceId, data);
};

export const withdrawFromCard = async (workspaceId: string, provider: string, data: UnifiedTypes.WithdrawFromCardInput) => {
  const adapter = getProviderAdapter(provider);
  return await adapter.withdrawFromCard(workspaceId, data);
};

export const freezeCard = async (workspaceId: string, provider: string, cardId: string) => {
  const adapter = getProviderAdapter(provider);
  return await adapter.freezeCard(workspaceId, cardId);
};

export const unfreezeCard = async (workspaceId: string, provider: string, cardId: string) => {
  const adapter = getProviderAdapter(provider);
  return await adapter.unfreezeCard(workspaceId, cardId);
};

export const updateSecureSettings = async (
  workspaceId: string,
  provider: string,
  cardId: string,
  data: UnifiedTypes.UpdateCardSecureSettingsInput
) => {
  const adapter = getProviderAdapter(provider);
  return await adapter.updateSecureSettings(workspaceId, cardId, data);
};

export const terminateCard = async (workspaceId: string, provider: string, cardId: string) => {
  const adapter = getProviderAdapter(provider);
  return await adapter.terminateCard(workspaceId, cardId);
};

// Card Users
export const registerVirtualCardUser = async (
  workspaceId: string,
  provider: string,
  data: UnifiedTypes.RegisterVirtualCardUserInput
) => {
  const adapter = getProviderAdapter(provider);
  return await adapter.registerVirtualCardUser(workspaceId, data);
};

export const listCardUsers = async (workspaceId: string, provider: string) => {
  const adapter = getProviderAdapter(provider);
  return await adapter.listCardUsers(workspaceId);
};

export const getCardUser = async (workspaceId: string, provider: string, cardUserId: string) => {
  const adapter = getProviderAdapter(provider);
  return await adapter.getCardUser(workspaceId, cardUserId);
};
