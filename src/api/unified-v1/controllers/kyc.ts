import { getProviderAdapter } from '../../../helpers/adapters/providerAdapter';
import * as HifiBridgeInterfaces from '../../../interfaces/hifi-bridge';
import * as GraphInterfaces from '../../../interfaces/graph';
import { getSandboxProviderAdapter } from '../../../helpers/adapters/sandbox/providerAdapter';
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
  },
  environment: string
) => {
  const adapter = environment === 'sandbox' ? getSandboxProviderAdapter(provider) : getProviderAdapter(provider);

  return await adapter.listAllKycStatuses(data, workspaceId);
};

export const retrieveKycInfo = async (workspaceId: string, provider: string, userId: string, environment: string) => {
  const adapter = environment === 'sandbox' ? getSandboxProviderAdapter(provider) : getProviderAdapter(provider);
  return await adapter.retrieveKycInfo(userId, workspaceId);
};

export const retrieveKycStatus = async (
  workspaceId: string,
  provider: string,
  userId: string,
  rails: HifiBridgeInterfaces.RailsEnum,
  environment: string
) => {
  const adapter = environment === 'sandbox' ? getSandboxProviderAdapter(provider) : getProviderAdapter(provider);
  return await adapter.retrieveKycStatus(userId, rails, workspaceId);
};

export const retrieveKycRequirements = async (
  workspaceId: string,
  provider: string,
  userId: string,
  rails: HifiBridgeInterfaces.RailsEnum,
  environment: string
) => {
  const adapter = environment === 'sandbox' ? getSandboxProviderAdapter(provider) : getProviderAdapter(provider);
  return await adapter.retrieveKycRequirements(workspaceId, userId, rails);
};

export const generateKycLink = async (
  workspaceId: string,
  userId: string,
  provider: string,
  data: HifiBridgeInterfaces.KycLinkForUnlockingRails,
  environment: string
) => {
  const adapter = environment === 'sandbox' ? getSandboxProviderAdapter(provider) : getProviderAdapter(provider);
  return await adapter.generateKycLink(workspaceId, userId, data);
};

export const updateKyc = async (
  workspaceId: string,
  provider: string,
  userId: string,
  data: HifiBridgeInterfaces.IndividualKycUpdate | HifiBridgeInterfaces.BusinessKycUpdate,
  environment: string
) => {
  const adapter = environment === 'sandbox' ? getSandboxProviderAdapter(provider) : getProviderAdapter(provider);
  return await adapter.updateKyc(workspaceId, userId, data);
};

export const submitKyc = async (
  workspaceId: string,
  provider: string,
  userId: string,
  data: HifiBridgeInterfaces.SubmitKycRequest,
  environment: string
) => {
  const adapter = environment === 'sandbox' ? getSandboxProviderAdapter(provider) : getProviderAdapter(provider);
  return await adapter.submitKyc(workspaceId, userId, data);
};

export const upgradePersonKyc = async (
  workspaceId: string,
  provider: string,
  userId: string,
  data: GraphInterfaces.UpgradePersonKycRequestData,
  environment: string
) => {
  const adapter = environment === 'sandbox' ? getSandboxProviderAdapter(provider) : getProviderAdapter(provider);
  return await adapter.upgradePersonKyc(workspaceId, userId, data);
};

export const getSupportedCountries = async (provider: string, environment: string) => {
  const adapter = environment === 'sandbox' ? getSandboxProviderAdapter(provider) : getProviderAdapter(provider);
  return await adapter.getSupportedCountries();
};

export const getCountryRequirements = async (provider: string, countryCode: string, environment: string) => {
  const adapter = environment === 'sandbox' ? getSandboxProviderAdapter(provider) : getProviderAdapter(provider);
  return await adapter.getCountryRequirements(countryCode);
};
