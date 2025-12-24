import { Types, ClientSession } from 'mongoose';
import IntegrationProviderConfig, { IntegrationProviderConfigAttributes } from '../../../models/integrations/provider-config';

export const createIntegrationProviderConfig = async (
  data: Partial<IntegrationProviderConfigAttributes>,
  session?: ClientSession
) => {
  const providerConfig = new IntegrationProviderConfig(data);
  return await providerConfig.save({ session });
};

export const getAllIntegrationProviderConfigs = async (
  filter: Partial<Record<keyof IntegrationProviderConfigAttributes, any>> = {},
  options: { limit?: number; skip?: number; sort?: any; session?: ClientSession } = {}
) => {
  const { limit = 100, skip = 0, sort = { createdAt: -1 }, session } = options;
  return await IntegrationProviderConfig.find(filter)
    .limit(limit)
    .skip(skip)
    .sort(sort)
    .session(session || null);
};

export const getOneIntegrationProviderConfig = async (
  filter: Partial<Record<keyof IntegrationProviderConfigAttributes, any>>,
  session?: ClientSession
) => {
  return await IntegrationProviderConfig.findOne(filter).session(session || null);
};

export const getIntegrationProviderConfigById = async (id: string | Types.ObjectId, session?: ClientSession) => {
  return await IntegrationProviderConfig.findById(id).session(session || null);
};

export const getIntegrationProviderConfigByWorkspaceAndProvider = async (
  workspaceId: string | Types.ObjectId,
  provider: string,
  session?: ClientSession
) => {
  return await IntegrationProviderConfig.findOne({
    workspaceId,
    provider
  }).session(session || null);
};

export const getEnabledProviderConfigs = async (workspaceId: string | Types.ObjectId, session?: ClientSession) => {
  return await IntegrationProviderConfig.find({
    workspaceId,
    isEnabled: true,
    isActive: true
  }).session(session || null);
};

export const getProviderConfigsByEnvironment = async (
  workspaceId: string | Types.ObjectId,
  environment: string,
  session?: ClientSession
) => {
  return await IntegrationProviderConfig.find({
    workspaceId,
    environment,
    isActive: true
  }).session(session || null);
};

export const updateIntegrationProviderConfig = async (
  id: string | Types.ObjectId,
  data: Partial<IntegrationProviderConfigAttributes>,
  session?: ClientSession
) => {
  return await IntegrationProviderConfig.findByIdAndUpdate(id, data, { new: true, session });
};

export const deleteIntegrationProviderConfig = async (id: string | Types.ObjectId, session?: ClientSession) => {
  return await IntegrationProviderConfig.findByIdAndDelete(id, { session });
};

export const deactivateProviderConfig = async (id: string | Types.ObjectId, session?: ClientSession) => {
  return await IntegrationProviderConfig.findByIdAndUpdate(
    id,
    { isActive: false, deactivatedAt: new Date() },
    { new: true, session }
  );
};

export const activateProviderConfig = async (id: string | Types.ObjectId, session?: ClientSession) => {
  return await IntegrationProviderConfig.findByIdAndUpdate(
    id,
    { isActive: true, activatedAt: new Date() },
    { new: true, session }
  );
};

export const countIntegrationProviderConfigs = async (
  filter: Partial<Record<keyof IntegrationProviderConfigAttributes, any>> = {},
  session?: ClientSession
) => {
  return await IntegrationProviderConfig.countDocuments(filter).session(session || null);
};
