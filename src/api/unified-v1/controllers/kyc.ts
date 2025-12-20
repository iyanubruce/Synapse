import { getProviderAdapter } from '../../../helpers/adapters/providerAdapter';

import * as HifiBridgeInterfaces from '../../../interfaces/hifi-bridge';
import * as GraphInterfaces from '../../../interfaces/graph';

export const listAllKycStatuses = async (
  workspaceId: string,
  provider: string,
  data: {
    userId?: string;
    createdAfter?: Date;
    createdBefore?: Date;
    status?: string;
    limit?: number;
    skip?: number;
  }
) => {
  const adapter = getProviderAdapter(provider);

  return await adapter.listAllKycStatuses(data, workspaceId);
};

export const retrieveKycInfo = async (workspaceId: string, provider: string, userId: string) => {
  const adapter = getProviderAdapter(provider);
  return await adapter.retrieveKycInfo(userId, workspaceId);
};

export const retrieveKycStatus = async (
  workspaceId: string,
  provider: string,
  userId: string,
  rails: HifiBridgeInterfaces.RailsEnum
) => {
  const adapter = getProviderAdapter(provider);
  return await adapter.retrieveKycStatus(userId, rails, workspaceId);
};

export const retrieveKycRequirements = async (
  workspaceId: string,
  provider: string,
  userId: string,
  rails: HifiBridgeInterfaces.RailsEnum
) => {
  const adapter = getProviderAdapter(provider);
  return await adapter.retrieveKycRequirements(workspaceId, userId, rails);
};

export const generateKycLink = async (
  workspaceId: string,
  userId: string,
  provider: string,
  data: HifiBridgeInterfaces.KycLinkForUnlockingRails
) => {
  const adapter = getProviderAdapter(provider);
  return await adapter.generateKycLink(workspaceId, userId, data);
};

export const updateKyc = async (
  workspaceId: string,
  provider: string,
  userId: string,
  data: HifiBridgeInterfaces.IndividualKycUpdate | HifiBridgeInterfaces.BusinessKycUpdate
) => {
  const adapter = getProviderAdapter(provider);
  return await adapter.updateKyc(workspaceId, userId, data);
};

export const submitKyc = async (
  workspaceId: string,
  provider: string,
  userId: string,
  data: HifiBridgeInterfaces.SubmitKycRequest
) => {
  const adapter = getProviderAdapter(provider);
  return await adapter.submitKyc(workspaceId, userId, data);
};

export const upgradePersonKyc = async (
  workspaceId: string,
  provider: string,
  userId: string,
  data: GraphInterfaces.UpgradePersonKycRequestData
) => {
  const adapter = getProviderAdapter(provider);
  return await adapter.upgradePersonKyc(workspaceId, userId, data);
};

export const getSupportedCountries = async (provider: string) => {
  const adapter = getProviderAdapter(provider);
  return await adapter.getSupportedCountries();
};

export const getCountryRequirements = async (provider: string, countryCode: string) => {
  const adapter = getProviderAdapter(provider);
  return await adapter.getCountryRequirements(countryCode);
};
