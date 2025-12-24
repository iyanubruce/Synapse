import * as UnifiedTypes from '../../../interfaces/unified';
import * as HifiBridgeInterfaces from '../../../interfaces/hifi-bridge';
import { getProviderAdapter } from '../../../helpers/adapters/providerAdapter';
import { getSandboxProviderAdapter } from '../../../helpers/adapters/sandbox/providerAdapter';

// export const listOnramps = async (workspaceId: string, provider: string, filters?: UnifiedTypes.ListPayoutsRequestData) => {
//   const adapter = getProviderAdapter(provider);
//   return await adapter.listOnramps(workspaceId, filters);
// };

// export const retrieveOnramp = async (workspaceId: string, provider: string, onrampId: string) => {
//   const adapter = getProviderAdapter(provider);
//   return await adapter.retrieveOnramp(workspaceId, onrampId);
// };

// export const retrieveOnrampRate = async (workspaceId: string, provider: string, data: UnifiedTypes.RetrieveOnrampRateInput) => {
//   const adapter = getProviderAdapter(provider);
//   return await adapter.retrieveOnrampRate(data);
// };

export const createOnramp = async (
  workspaceId: string,
  provider: string,
  data: HifiBridgeInterfaces.CreateOnrampRequestData,
  environment: string
) => {
  const adapter = environment === 'sandbox' ? getSandboxProviderAdapter(provider) : getProviderAdapter(provider);
  return await adapter.createOnramp(workspaceId, data);
};

// export const acceptOnrampQuote = async (workspaceId: string, provider: string, onrampId: string) => {
//   const adapter = getProviderAdapter(provider);
//   return await adapter.acceptOnrampQuote(workspaceId, onrampId);
// };
