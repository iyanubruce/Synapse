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
