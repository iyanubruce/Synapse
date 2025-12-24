import { HifiBridgeAdapter } from '../../../helpers/adapters/HifiBridgeAdapter';
import { GraphAdapter } from '../../../helpers/adapters/GraphAdapter';
import { BrailsAdapter } from '../../../helpers/adapters/BrailsAdapter';
import { IProviderAdapter } from '../../../helpers/adapters/IProviderAdapter';
import { BadRequestError } from '../../../errors';
import * as UnifiedTypes from '../../../interfaces/unified';
import { getProviderAdapter } from '../../../helpers/adapters/providerAdapter';
import { getSandboxProviderAdapter } from '../../../helpers/adapters/sandbox/providerAdapter';

export const listUbo = async (workspaceId: string, provider: string, entityId: string, environment: string) => {
  const adapter = environment === 'sandbox' ? getSandboxProviderAdapter(provider) : getProviderAdapter(provider);
  return await adapter.listUbo(workspaceId, entityId);
};

export const fetchUbo = async (workspaceId: string, provider: string, uboId: string, environment: string) => {
  const adapter = environment === 'sandbox' ? getSandboxProviderAdapter(provider) : getProviderAdapter(provider);
  return await adapter.fetchUbo(workspaceId, uboId);
};

export const createUbo = async (
  workspaceId: string,
  provider: string,
  entityId: string,
  data: UnifiedTypes.UnifiedUbo,
  environment: string
) => {
  const adapter = environment === 'sandbox' ? getSandboxProviderAdapter(provider) : getProviderAdapter(provider);
  return await adapter.createUbo(workspaceId, entityId, data);
};

export const updateUbo = async (
  workspaceId: string,
  provider: string,
  uboId: string,
  data: Partial<UnifiedTypes.UnifiedUbo>,
  environment: string
) => {
  const adapter = environment === 'sandbox' ? getSandboxProviderAdapter(provider) : getProviderAdapter(provider);
  return await adapter.updateUbo(workspaceId, uboId, data);
};

export const deleteUbo = async (workspaceId: string, provider: string, uboId: string, environment: string) => {
  const adapter = environment === 'sandbox' ? getSandboxProviderAdapter(provider) : getProviderAdapter(provider);
  return await adapter.deleteUbo(workspaceId, uboId);
};
