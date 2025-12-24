import { Types, ClientSession } from 'mongoose';
import IntegrationTransaction, { IntegrationTransactionAttributes } from '../../../models/integrations/transaction';

export const createIntegrationTransaction = async (data: Partial<IntegrationTransactionAttributes>, session?: ClientSession) => {
  data.environment = 'sandbox';
  const transaction = new IntegrationTransaction(data);
  return await transaction.save({ session });
};

export const getAllIntegrationTransactions = async (
  filter: Partial<Record<keyof IntegrationTransactionAttributes, any>> = {},
  options: { limit?: number; skip?: number; sort?: any; session?: ClientSession } = {}
) => {
  filter.environment = 'sandbox';
  const { limit = 100, skip = 0, sort = { createdAt: -1 }, session } = options;
  return await IntegrationTransaction.find(filter)
    .limit(limit)
    .skip(skip)
    .sort(sort)
    .session(session || null);
};

export const getOneIntegrationTransaction = async (
  filter: Partial<Record<keyof IntegrationTransactionAttributes, any>>,
  session?: ClientSession
) => {
  filter.environment = 'sandbox';
  return await IntegrationTransaction.findOne(filter).session(session || null);
};

export const getIntegrationTransactionById = async (id: string | Types.ObjectId, session?: ClientSession) => {
  return await IntegrationTransaction.findById(id).session(session || null);
};

export const getIntegrationTransactionByProvider = async (
  workspaceId: string | Types.ObjectId,
  provider: string,
  providerTransactionId: string,
  session?: ClientSession
) => {
  return await IntegrationTransaction.findOne({
    workspaceId,
    provider,
    providerTransactionId,
    environment: 'sandbox'
  }).session(session || null);
};

export const getIntegrationTransactionsByUser = async (
  integrationUserId: string | Types.ObjectId,
  status?: string,
  options: { limit?: number; skip?: number; session?: ClientSession } = {}
) => {
  const { limit = 100, skip = 0, session } = options;
  const filter: any = { integrationUserId, environment: 'sandbox' };
  if (status) filter.status = status;
  return await IntegrationTransaction.find(filter)
    .limit(limit)
    .skip(skip)
    .sort({ createdAt: -1 })
    .session(session || null);
};

export const getIntegrationTransactionsByAccount = async (
  integrationAccountId: string | Types.ObjectId,
  options: { limit?: number; skip?: number; session?: ClientSession } = {}
) => {
  const { limit = 100, skip = 0, session } = options;
  return await IntegrationTransaction.find({ integrationAccountId })
    .limit(limit)
    .skip(skip)
    .sort({ createdAt: -1 })
    .session(session || null);
};

export const getIntegrationTransactionByProviderId = async (providerId: string, session?: ClientSession) => {
  return await IntegrationTransaction.findOne({ providerId, environment: 'sandbox' }).session(session || null);
};

export const getIntegrationTransactionsByCard = async (
  integrationCardId: string | Types.ObjectId,
  options: { limit?: number; skip?: number; session?: ClientSession } = {}
) => {
  const { limit = 100, skip = 0, session } = options;
  return await IntegrationTransaction.find({ integrationCardId, environment: 'sandbox' })
    .limit(limit)
    .skip(skip)
    .sort({ createdAt: -1 })
    .session(session || null);
};

export const updateIntegrationTransaction = async (
  id: string | Types.ObjectId,
  data: Partial<IntegrationTransactionAttributes>,
  session?: ClientSession
) => {
  return await IntegrationTransaction.findByIdAndUpdate(id, data, { new: true, session });
};

export const deleteIntegrationTransaction = async (id: string | Types.ObjectId, session?: ClientSession) => {
  return await IntegrationTransaction.findByIdAndDelete(id, { session });
};

export const countIntegrationTransactions = async (
  filter: Partial<Record<keyof IntegrationTransactionAttributes, any>> = {},
  session?: ClientSession
) => {
  filter.environment = 'sandbox';
  return await IntegrationTransaction.countDocuments(filter).session(session || null);
};
