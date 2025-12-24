import * as UnifiedTypes from '../../../interfaces/unified';
import { getProviderAdapter } from '../../../helpers/adapters/providerAdapter';
import { getSandboxProviderAdapter } from '../../../helpers/adapters/sandbox/providerAdapter';

export const listOfframps = async (
  workspaceId: string,
  provider: string,
  filters: UnifiedTypes.ListPayoutsRequestData | undefined,
  environment: string
) => {
  const adapter = environment === 'sandbox' ? getSandboxProviderAdapter(provider) : getProviderAdapter(provider);
  return await adapter.listOfframps(workspaceId, filters);
};

export const retrieveOfframp = async (workspaceId: string, provider: string, offrampId: string, environment: string) => {
  const adapter = environment === 'sandbox' ? getSandboxProviderAdapter(provider) : getProviderAdapter(provider);
  return await adapter.retrieveOfframp(workspaceId, offrampId);
};

export const retrieveOfframpRate = async (
  workspaceId: string,
  provider: string,
  data: UnifiedTypes.RetrieveOfframpRateInput,
  environment: string
) => {
  const adapter = environment === 'sandbox' ? getSandboxProviderAdapter(provider) : getProviderAdapter(provider);
  return await adapter.retrieveOfframpRate(data);
};

export const createOfframp = async (
  workspaceId: string,
  provider: string,
  userId: string,
  data: UnifiedTypes.CreatePayoutInput,
  environment: string
) => {
  const adapter = environment === 'sandbox' ? getSandboxProviderAdapter(provider) : getProviderAdapter(provider);
  return await adapter.createOfframp(workspaceId, userId, data);
};

export const acceptOfframpQuote = async (workspaceId: string, provider: string, offrampId: string, environment: string) => {
  const adapter = environment === 'sandbox' ? getSandboxProviderAdapter(provider) : getProviderAdapter(provider);
  return await adapter.acceptOfframpQuote(workspaceId, offrampId);
};
