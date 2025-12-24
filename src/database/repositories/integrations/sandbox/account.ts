import { Types, ClientSession } from 'mongoose';
import IntegrationAccount, { IntegrationAccountAttributes } from '../../../models/integrations/account';

export const createIntegrationAccount = async (data: Partial<IntegrationAccountAttributes>, session?: ClientSession) => {
  data.environment = 'sandbox';
  const account = new IntegrationAccount(data);
  return await account.save({ session });
};

export const getAllIntegrationAccounts = async (
  filter: Partial<Record<keyof IntegrationAccountAttributes, any>> = {},
  options: { limit?: number; skip?: number; sort?: any; session?: ClientSession } = {}
) => {
  filter.environment = 'sandbox';
  const { limit = 100, skip = 0, sort = { createdAt: -1 }, session } = options;
  return await IntegrationAccount.find({ ...filter, isDeleted: false })
    .limit(limit)
    .skip(skip)
    .sort(sort)
    .session(session || null);
};

export const getOneIntegrationAccount = async (
  filter: Partial<Record<keyof IntegrationAccountAttributes, any>>,
  session?: ClientSession
) => {
  filter.environment = 'sandbox';
  return await IntegrationAccount.findOne({ ...filter, isDeleted: false }).session(session || null);
};

export const getIntegrationAccountById = async (id: string | Types.ObjectId, session?: ClientSession) => {
  return await IntegrationAccount.findOne({ _id: id, isDeleted: false, environment: 'sandbox' }).session(session || null);
};

export const getIntegrationAccountByProvider = async (
  workspaceId: string | Types.ObjectId,
  provider: string,
  providerAccountId: string,
  session?: ClientSession
) => {
  return await IntegrationAccount.findOne({
    workspaceId,
    provider,
    providerAccountId,
    isDeleted: false,
    environment: 'sandbox'
  }).session(session || null);
};
export const getIntegrationAccountByProviderId = async (providerAccountId: string, session?: ClientSession) => {
  return await IntegrationAccount.findOne({
    providerAccountId,
    isDeleted: false,
    environment: 'sandbox'
  }).session(session || null);
};
export const getIntegrationAccountsByUser = async (
  integrationUserId: string | Types.ObjectId,
  accountType?: string,
  session?: ClientSession
) => {
  const filter: any = { integrationUserId, isDeleted: false, environment: 'sandbox' };
  if (accountType) filter.accountType = accountType;
  return await IntegrationAccount.find(filter)
    .sort({ createdAt: -1 })
    .session(session || null);
};

export const updateIntegrationAccount = async (
  id: string | Types.ObjectId,
  data: Partial<IntegrationAccountAttributes>,
  session?: ClientSession
) => {
  return await IntegrationAccount.findByIdAndUpdate(id, data, { new: true, session });
};

export const deleteIntegrationAccount = async (
  id: string | Types.ObjectId,
  hardDelete: boolean = false,
  session?: ClientSession
) => {
  if (hardDelete) {
    return await IntegrationAccount.findByIdAndDelete(id, { session });
  }
  return await IntegrationAccount.findByIdAndUpdate(id, { isDeleted: true, isActive: false }, { new: true, session });
};

export const countIntegrationAccounts = async (
  filter: Partial<Record<keyof IntegrationAccountAttributes, any>> = {},
  session?: ClientSession
) => {
  filter.environment = 'sandbox';
  return await IntegrationAccount.countDocuments({ ...filter, isDeleted: false }).session(session || null);
};
