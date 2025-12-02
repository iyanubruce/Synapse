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

// Payout Destinations
export const createPayoutDestination = async (
  workspaceId: string,
  provider: string,
  userId: string,
  data: UnifiedTypes.CreatePayoutDestinationInput
) => {
  const adapter = getProviderAdapter(provider);
  return await adapter.createPayoutDestination(workspaceId, userId, data);
};

export const listPayoutDestinations = async (
  workspaceId: string,
  provider: string,
  userId?: string
) => {
  const adapter = getProviderAdapter(provider);
  return await adapter.listPayoutDestinations(workspaceId, userId);
};

export const fetchPayoutDestination = async (workspaceId: string, provider: string, destinationId: string) => {
  const adapter = getProviderAdapter(provider);
  return await adapter.fetchPayoutDestination(workspaceId, destinationId);
};

// Payouts
export const createPayout = async (
  workspaceId: string,
  provider: string,
  userId: string,
  data: UnifiedTypes.CreatePayoutInput
) => {
  const adapter = getProviderAdapter(provider);
  return await adapter.createPayout(workspaceId, userId, data);
};

export const fetchPayout = async (workspaceId: string, provider: string, payoutId: string) => {
  const adapter = getProviderAdapter(provider);
  return await adapter.fetchPayout(workspaceId, payoutId);
};

export const listPayouts = async (
  workspaceId: string,
  provider: string,
  filters?: UnifiedTypes.ListPayoutsRequestData
) => {
  const adapter = getProviderAdapter(provider);
  return await adapter.listPayouts(workspaceId, filters);
};

export const finalizePayout = async (workspaceId: string, provider: string, payoutId: string) => {
  const adapter = getProviderAdapter(provider);
  return await adapter.finalizePayout(workspaceId, payoutId);
};

export const attachPayoutDocument = async (
  workspaceId: string,
  provider: string,
  payoutId: string,
  fileBuffer: Buffer,
  fileName: string,
  name: string,
  type: string
) => {
  const adapter = getProviderAdapter(provider);
  return await adapter.attachPayoutDocument(payoutId, fileBuffer, fileName, name, type);
};

// Offramps
export const listOfframps = async (
  workspaceId: string,
  provider: string,
  filters?: UnifiedTypes.ListPayoutsRequestData
) => {
  const adapter = getProviderAdapter(provider);
  return await adapter.listOfframps(workspaceId, filters);
};

export const retrieveOfframp = async (workspaceId: string, provider: string, offrampId: string) => {
  const adapter = getProviderAdapter(provider);
  return await adapter.retrieveOfframp(workspaceId, offrampId);
};

export const retrieveOfframpRate = async (
  workspaceId: string,
  provider: string,
  data: UnifiedTypes.RetrieveOfframpRateInput
) => {
  const adapter = getProviderAdapter(provider);
  return await adapter.retrieveOfframpRate(data);
};

export const createOfframp = async (
  workspaceId: string,
  provider: string,
  userId: string,
  data: UnifiedTypes.CreatePayoutInput
) => {
  const adapter = getProviderAdapter(provider);
  return await adapter.createOfframp(workspaceId, userId, data);
};

export const acceptOfframpQuote = async (workspaceId: string, provider: string, offrampId: string) => {
  const adapter = getProviderAdapter(provider);
  return await adapter.acceptOfframpQuote(workspaceId, offrampId);
};

// Beneficiaries
export const addBeneficiary = async (
  workspaceId: string,
  provider: string,
  data: UnifiedTypes.CreateBeneficiaryInput
) => {
  const adapter = getProviderAdapter(provider);
  return await adapter.addBeneficiary(data);
};

export const getBeneficiary = async (workspaceId: string, provider: string, beneficiaryId: string) => {
  const adapter = getProviderAdapter(provider);
  return await adapter.getBeneficiary(beneficiaryId);
};

export const listBeneficiaries = async (workspaceId: string, provider: string) => {
  const adapter = getProviderAdapter(provider);
  return await adapter.listBeneficiaries();
};

// Supported Banks
export const listSupportedBanks = async (workspaceId: string, provider: string, country: string, currency: string) => {
  const adapter = getProviderAdapter(provider);
  return await adapter.listSupportedBanks(country, currency);
};

// Exchange Rates
export const getAllExchangeRates = async (workspaceId: string, provider: string) => {
  const adapter = getProviderAdapter(provider);
  return await adapter.getAllExchangeRates(workspaceId);
};

export const getExchangeRateByCurrency = async (workspaceId: string, provider: string, fromCurrency: string, toCurrency: string) => {
  const adapter = getProviderAdapter(provider);
  return await adapter.getExchangeRateByCurrency(workspaceId, fromCurrency, toCurrency);
};
