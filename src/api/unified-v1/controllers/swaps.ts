import * as UnifiedTypes from '../../../interfaces/unified';
import { getProviderAdapter } from '../../../helpers/adapters/providerAdapter';
import { getSandboxProviderAdapter } from '../../../helpers/adapters/sandbox/providerAdapter';

// Bridging Requests
export const listBridgingRequests = async (
  workspaceId: string,
  provider: string,
  filters: UnifiedTypes.ListBridgingRequestsRequestData | undefined,
  environment: string
) => {
  const adapter = environment === 'sandbox' ? getSandboxProviderAdapter(provider) : getProviderAdapter(provider);
  return await adapter.listBridgingRequests(workspaceId, filters);
};

export const retrieveBridgingRequest = async (
  workspaceId: string,
  provider: string,
  bridgingRequestId: string,
  environment: string
) => {
  const adapter = environment === 'sandbox' ? getSandboxProviderAdapter(provider) : getProviderAdapter(provider);
  return await adapter.retrieveBridgingRequest(workspaceId, bridgingRequestId);
};

export const createBridgingRequest = async (
  workspaceId: string,
  provider: string,
  data: UnifiedTypes.CreateBridgingRequestInput,
  environment: string
) => {
  const adapter = environment === 'sandbox' ? getSandboxProviderAdapter(provider) : getProviderAdapter(provider);
  return await adapter.createBridgingRequest(workspaceId, data);
};

export const acceptBridgingRequest = async (
  workspaceId: string,
  provider: string,
  bridgingRequestId: string,
  environment: string
) => {
  const adapter = environment === 'sandbox' ? getSandboxProviderAdapter(provider) : getProviderAdapter(provider);
  return await adapter.acceptBridgingRequest(workspaceId, bridgingRequestId);
};

// Swaps
export const listSwaps = async (
  workspaceId: string,
  provider: string,
  filters: UnifiedTypes.ListSwapsRequestData | undefined,
  environment: string
) => {
  const adapter = environment === 'sandbox' ? getSandboxProviderAdapter(provider) : getProviderAdapter(provider);
  return await adapter.listSwaps(workspaceId, filters);
};

export const retrieveSwap = async (workspaceId: string, provider: string, swapId: string, environment: string) => {
  const adapter = environment === 'sandbox' ? getSandboxProviderAdapter(provider) : getProviderAdapter(provider);
  return await adapter.retrieveSwap(workspaceId, swapId);
};

export const createSwap = async (
  workspaceId: string,
  provider: string,
  data: UnifiedTypes.CreateSwapInput,
  environment: string
) => {
  const adapter = environment === 'sandbox' ? getSandboxProviderAdapter(provider) : getProviderAdapter(provider);
  return await adapter.createSwap(workspaceId, data);
};

export const acceptSwap = async (workspaceId: string, provider: string, swapId: string, environment: string) => {
  const adapter = environment === 'sandbox' ? getSandboxProviderAdapter(provider) : getProviderAdapter(provider);
  return await adapter.acceptSwap(workspaceId, swapId);
};

export const initializeSwap = async (
  workspaceId: string,
  provider: string,
  data: UnifiedTypes.InitializeSwapInput,
  environment: string
) => {
  const adapter = environment === 'sandbox' ? getSandboxProviderAdapter(provider) : getProviderAdapter(provider);
  return await adapter.initializeSwap(workspaceId, data);
};

export const finalizeSwap = async (workspaceId: string, provider: string, swapId: string, environment: string) => {
  const adapter = environment === 'sandbox' ? getSandboxProviderAdapter(provider) : getProviderAdapter(provider);
  return await adapter.finalizeSwap(workspaceId, swapId);
};
