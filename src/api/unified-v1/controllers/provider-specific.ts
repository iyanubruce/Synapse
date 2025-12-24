import * as HifiBridgeInterfaces from '../../../interfaces/hifi-bridge';
import * as GraphInterfaces from '../../../interfaces/graph';
import { getProviderAdapter } from '../../../helpers/adapters/providerAdapter';
import { getSandboxProviderAdapter } from '../../../helpers/adapters/sandbox/providerAdapter';

// HiFi Bridge - Transfer Approvals
export const listPendingTransferApprovals = async (workspaceId: string, provider: string, environment: string) => {
  const adapter = environment === 'sandbox' ? getSandboxProviderAdapter(provider) : getProviderAdapter(provider);
  return await adapter.listPendingTransferApprovals(workspaceId);
};

export const getTransferApproval = async (workspaceId: string, provider: string, approvalId: string, environment: string) => {
  const adapter = environment === 'sandbox' ? getSandboxProviderAdapter(provider) : getProviderAdapter(provider);
  return await adapter.getTransferApproval(workspaceId, approvalId);
};

export const approveTransfer = async (
  workspaceId: string,
  provider: string,
  approvalId: string,
  data: HifiBridgeInterfaces.ApproveTransferRequestData,
  environment: string
) => {
  const adapter = environment === 'sandbox' ? getSandboxProviderAdapter(provider) : getProviderAdapter(provider);
  return await adapter.approveTransfer(workspaceId, approvalId, data);
};

export const rejectTransfer = async (
  workspaceId: string,
  provider: string,
  approvalId: string,
  data: HifiBridgeInterfaces.RejectTransferRequestData,
  environment: string
) => {
  const adapter = environment === 'sandbox' ? getSandboxProviderAdapter(provider) : getProviderAdapter(provider);
  return await adapter.rejectTransfer(workspaceId, approvalId, data);
};

// HiFi Bridge - Settlement Rules
export const listSettlementRules = async (workspaceId: string, provider: string, environment: string) => {
  const adapter = environment === 'sandbox' ? getSandboxProviderAdapter(provider) : getProviderAdapter(provider);
  return await adapter.listSettlementRules(workspaceId);
};

export const retrieveSettlementRule = async (workspaceId: string, provider: string, ruleId: string, environment: string) => {
  const adapter = environment === 'sandbox' ? getSandboxProviderAdapter(provider) : getProviderAdapter(provider);
  return await adapter.retrieveSettlementRule(workspaceId, ruleId);
};

export const createSettlementRule = async (
  workspaceId: string,
  provider: string,
  data: HifiBridgeInterfaces.CreateSettlementRuleRequestData,
  environment: string
) => {
  const adapter = environment === 'sandbox' ? getSandboxProviderAdapter(provider) : getProviderAdapter(provider);
  return await adapter.createSettlementRule(workspaceId, data);
};

export const updateSettlementRule = async (
  workspaceId: string,
  provider: string,
  ruleId: string,
  data: HifiBridgeInterfaces.UpdateSettlementRuleRequestData,
  environment: string
) => {
  const adapter = environment === 'sandbox' ? getSandboxProviderAdapter(provider) : getProviderAdapter(provider);
  return await adapter.updateSettlementRule(workspaceId, ruleId, data);
};

export const applySettlementRule = async (
  workspaceId: string,
  provider: string,
  userId: string,
  accountId: string,
  ruleId: string,
  environment: string
) => {
  const adapter = environment === 'sandbox' ? getSandboxProviderAdapter(provider) : getProviderAdapter(provider);
  return await adapter.applySettlementRule(workspaceId, userId, accountId, ruleId);
};

export const deleteSettlementRule = async (workspaceId: string, provider: string, ruleId: string, environment: string) => {
  const adapter = environment === 'sandbox' ? getSandboxProviderAdapter(provider) : getProviderAdapter(provider);
  return await adapter.deleteSettlementRule(workspaceId, ruleId);
};

export const removeSettlementRule = async (
  workspaceId: string,
  provider: string,
  userId: string,
  accountId: string,
  environment: string
) => {
  const adapter = environment === 'sandbox' ? getSandboxProviderAdapter(provider) : getProviderAdapter(provider);
  return await adapter.removeSettlementRule(workspaceId, userId, accountId);
};

// HiFi Bridge - File Upload
export const uploadFile = async (workspaceId: string, provider: string, file: Express.Multer.File, environment: string) => {
  const adapter = environment === 'sandbox' ? getSandboxProviderAdapter(provider) : getProviderAdapter(provider);
  return await adapter.uploadFile(file);
};

// HiFi Bridge - TOS Link
export const generateTosLink = async (
  workspaceId: string,
  provider: string,
  data: HifiBridgeInterfaces.ToSLink,
  environment: string
) => {
  const adapter = environment === 'sandbox' ? getSandboxProviderAdapter(provider) : getProviderAdapter(provider);
  return await adapter.generateTosLink(data);
};

export const retrieveTosLinkStatus = async (
  workspaceId: string,
  provider: string,
  signedAgreementId: string,
  environment: string
) => {
  const adapter = environment === 'sandbox' ? getSandboxProviderAdapter(provider) : getProviderAdapter(provider);
  return await adapter.retrieveTosLinkStatus(signedAgreementId);
};

// Graph - Banks
export const listBanks = async (workspaceId: string, provider: string, environment: string) => {
  const adapter = environment === 'sandbox' ? getSandboxProviderAdapter(provider) : getProviderAdapter(provider);
  return await adapter.listBanks();
};

// Graph - Conversions
export const createConversion = async (
  workspaceId: string,
  provider: string,
  data: GraphInterfaces.CreateConversionRequestData,
  environment: string
) => {
  const adapter = environment === 'sandbox' ? getSandboxProviderAdapter(provider) : getProviderAdapter(provider);
  return await adapter.createConversion(data);
};

export const fetchConversion = async (workspaceId: string, provider: string, conversionId: string, environment: string) => {
  const adapter = environment === 'sandbox' ? getSandboxProviderAdapter(provider) : getProviderAdapter(provider);
  return await adapter.fetchConversion(conversionId);
};

// Graph - Addresses
export const createAddress = async (workspaceId: string, provider: string, data: any, environment: string) => {
  const adapter = environment === 'sandbox' ? getSandboxProviderAdapter(provider) : getProviderAdapter(provider);
  return await adapter.createAddress(workspaceId, data);
};

export const fetchAddress = async (workspaceId: string, provider: string, addressId: string, environment: string) => {
  const adapter = environment === 'sandbox' ? getSandboxProviderAdapter(provider) : getProviderAdapter(provider);
  return await adapter.fetchAddress(workspaceId, addressId);
};

export const listAddresses = async (workspaceId: string, provider: string, filters: any, environment: string) => {
  const adapter = environment === 'sandbox' ? getSandboxProviderAdapter(provider) : getProviderAdapter(provider);
  return await adapter.listAddresses(workspaceId, filters);
};
