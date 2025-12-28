import { Types, ClientSession } from 'mongoose';
import IntegrationUser, { IntegrationUserAttributes } from '../../../models/integrations/user';

export const createIntegrationUser = async (data: Partial<IntegrationUserAttributes>, session?: ClientSession) => {
  data.environment = 'sandbox';
  const user = new IntegrationUser(data);
  return await user.save({ session });
};

export const getAllIntegrationUsers = async (
  filter: Partial<Record<keyof IntegrationUserAttributes, any>> = {},
  options: { limit?: number; skip?: number; sort?: any; session?: ClientSession } = {}
) => {
  console.log('filter:', filter);
  filter.environment = 'sandbox';
  const { limit = 100, skip = 0, sort = { createdAt: -1 }, session } = options;
  return await IntegrationUser.find({ ...filter, isDeleted: false })
    .limit(limit)
    .skip(skip)
    .sort(sort)
    .session(session || null);
};

export const getOneIntegrationUser = async (
  filter: Partial<Record<keyof IntegrationUserAttributes, any>>,
  session?: ClientSession
) => {
  filter.environment = 'sandbox';
  return await IntegrationUser.findOne({ ...filter, isDeleted: false }).session(session || null);
};

export const getIntegrationUserById = async (id: string | Types.ObjectId, session?: ClientSession) => {
  return await IntegrationUser.findOne({ _id: id, isDeleted: false, environment: 'sandbox' }).session(session || null);
};

export const getIntegrationUserByProvider = async (
  workspaceId: string | Types.ObjectId,
  provider: string,
  providerUserId: string,
  session?: ClientSession
) => {
  return await IntegrationUser.findOne({
    workspaceId,
    provider,
    providerUserId,
    isDeleted: false,
    environment: 'sandbox'
  }).session(session || null);
};

export const updateIntegrationUser = async (
  id: string | Types.ObjectId,
  data: Partial<IntegrationUserAttributes>,
  session?: ClientSession
) => {
  return await IntegrationUser.findByIdAndUpdate(id, data, { new: true, session });
};

export const getIntegrationUserByProviderId = async (providerId: string, session?: ClientSession) => {
  return await IntegrationUser.findOne({ providerUserId: providerId, isDeleted: false, environment: 'sandbox' }).session(
    session || null
  );
};

export const deleteIntegrationUser = async (
  id: string | Types.ObjectId,
  hardDelete: boolean = false,
  session?: ClientSession
) => {
  if (hardDelete) {
    return await IntegrationUser.findByIdAndDelete(id, { session });
  }
  return await IntegrationUser.findByIdAndUpdate(id, { isDeleted: true, isActive: false }, { new: true, session });
};

export const countIntegrationUsers = async (
  filter: Partial<Record<keyof IntegrationUserAttributes, any>> = {},
  session?: ClientSession
) => {
  filter.environment = 'sandbox';
  return await IntegrationUser.countDocuments({ ...filter, isDeleted: false }).session(session || null);
};
