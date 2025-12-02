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
    case 'brail':
      return new BrailsAdapter();
    default:
      throw new BadRequestError('Invalid provider');
  }
};

// Bridging Requests
export const listBridgingRequests = async (
  workspaceId: string,
  provider: string,
  filters?: UnifiedTypes.ListBridgingRequestsRequestData
) => {
  const adapter = getProviderAdapter(provider);
  return await adapter.listBridgingRequests(workspaceId, filters);
};

export const retrieveBridgingRequest = async (
  workspaceId: string,
  provider: string,
  bridgingRequestId: string
) => {
  const adapter = getProviderAdapter(provider);
  return await adapter.retrieveBridgingRequest(workspaceId, bridgingRequestId);
};

export const createBridgingRequest = async (
  workspaceId: string,
  provider: string,
  data: UnifiedTypes.CreateBridgingRequestInput
) => {
  const adapter = getProviderAdapter(provider);
  return await adapter.createBridgingRequest(workspaceId, data);
};

export const acceptBridgingRequest = async (workspaceId: string, provider: string, bridgingRequestId: string) => {
  const adapter = getProviderAdapter(provider);
  return await adapter.acceptBridgingRequest(workspaceId, bridgingRequestId);
};

// Swaps
export const listSwaps = async (
  workspaceId: string,
  provider: string,
  filters?: UnifiedTypes.ListSwapsRequestData
) => {
  const adapter = getProviderAdapter(provider);
  return await adapter.listSwaps(workspaceId, filters);
};

export const retrieveSwap = async (workspaceId: string, provider: string, swapId: string) => {
  const adapter = getProviderAdapter(provider);
  return await adapter.retrieveSwap(workspaceId, swapId);
};

export const createSwap = async (
  workspaceId: string,
  provider: string,
  data: UnifiedTypes.CreateSwapInput
) => {
  const adapter = getProviderAdapter(provider);
  return await adapter.createSwap(workspaceId, data);
};

export const acceptSwap = async (workspaceId: string, provider: string, swapId: string) => {
  const adapter = getProviderAdapter(provider);
  return await adapter.acceptSwap(workspaceId, swapId);
};

export const initializeSwap = async (workspaceId: string, provider: string, data: UnifiedTypes.InitializeSwapInput) => {
  const adapter = getProviderAdapter(provider);
  return await adapter.initializeSwap(workspaceId, data);
};

export const finalizeSwap = async (workspaceId: string, provider: string, swapId: string) => {
  const adapter = getProviderAdapter(provider);
  return await adapter.finalizeSwap(workspaceId, swapId);
};
