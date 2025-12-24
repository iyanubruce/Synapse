import * as UnifiedTypes from '../../../interfaces/unified';
import { getProviderAdapter } from '../../../helpers/adapters/providerAdapter';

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

export const listPayoutDestinations = async (workspaceId: string, provider: string, userId?: string) => {
  const adapter = getProviderAdapter(provider);
  console.log('Controller - Listing payout destinations for workspace:', workspaceId, 'userId:', userId);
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

export const listPayouts = async (workspaceId: string, provider: string, filters?: UnifiedTypes.ListPayoutsRequestData) => {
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
export const listOfframps = async (workspaceId: string, provider: string, filters?: UnifiedTypes.ListPayoutsRequestData) => {
  const adapter = getProviderAdapter(provider);
  return await adapter.listOfframps(workspaceId, filters);
};

export const retrieveOfframp = async (workspaceId: string, provider: string, offrampId: string) => {
  const adapter = getProviderAdapter(provider);
  return await adapter.retrieveOfframp(workspaceId, offrampId);
};

export const retrieveOfframpRate = async (workspaceId: string, provider: string, data: UnifiedTypes.RetrieveOfframpRateInput) => {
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
export const addBeneficiary = async (workspaceId: string, provider: string, data: UnifiedTypes.CreateBeneficiaryInput) => {
  const adapter = getProviderAdapter(provider);
  return await adapter.addBeneficiary(workspaceId, data);
};

export const getBeneficiary = async (workspaceId: string, provider: string, beneficiaryId: string) => {
  const adapter = getProviderAdapter(provider);
  return await adapter.getBeneficiary(workspaceId, beneficiaryId);
};

export const listBeneficiaries = async (workspaceId: string, provider: string, rest: any) => {
  const adapter = getProviderAdapter(provider);
  return await adapter.listBeneficiaries(workspaceId, rest);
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

export const getExchangeRateByCurrency = async (
  workspaceId: string,
  provider: string,
  fromCurrency: string,
  toCurrency: string
) => {
  const adapter = getProviderAdapter(provider);
  return await adapter.getExchangeRateByCurrency(workspaceId, fromCurrency, toCurrency);
};
