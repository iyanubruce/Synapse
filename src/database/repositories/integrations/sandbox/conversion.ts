import { Types, ClientSession } from 'mongoose';
import IntegrationConversion, { IntegrationConversionAttributes } from '../../../models/integrations/conversion';
import { filter } from 'compression';

export const createIntegrationConversion = async (data: Partial<IntegrationConversionAttributes>, session?: ClientSession) => {
  data.environment = 'sandbox';
  const conversion = new IntegrationConversion(data);
  return await conversion.save({ session });
};

export const getAllIntegrationConversions = async (
  filter: Partial<Record<keyof IntegrationConversionAttributes, any>> = {},
  options: { limit?: number; skip?: number; sort?: any; session?: ClientSession } = {}
) => {
  filter.environment = 'sandbox';
  const { limit = 100, skip = 0, sort = { createdAt: -1 }, session } = options;
  return await IntegrationConversion.find(filter)
    .limit(limit)
    .skip(skip)
    .sort(sort)
    .session(session || null);
};

export const getOneIntegrationConversion = async (
  filter: Partial<Record<keyof IntegrationConversionAttributes, any>>,
  session?: ClientSession
) => {
  filter.environment = 'sandbox';
  return await IntegrationConversion.findOne(filter).session(session || null);
};

export const getIntegrationConversionById = async (id: string | Types.ObjectId, session?: ClientSession) => {
  return await IntegrationConversion.findOne({ _id: id, environment: 'sandbox' }).session(session || null);
};

export const getIntegrationConversionByProvider = async (
  workspaceId: string | Types.ObjectId,
  provider: string,
  providerConversionId: string,
  session?: ClientSession
) => {
  return await IntegrationConversion.findOne({
    workspaceId,
    provider,
    providerConversionId,
    environment: 'sandbox'
  }).session(session || null);
};

export const getIntegrationConversionsByUser = async (
  integrationUserId: string | Types.ObjectId,
  status?: string,
  options: { limit?: number; skip?: number; session?: ClientSession } = {}
) => {
  const { limit = 100, skip = 0, session } = options;
  const filter: any = { integrationUserId, environment: 'sandbox' };
  if (status) filter.status = status;
  return await IntegrationConversion.find(filter)
    .limit(limit)
    .skip(skip)
    .sort({ createdAt: -1 })
    .session(session || null);
};

export const getIntegrationConversionsByCurrencyPair = async (
  workspaceId: string | Types.ObjectId,
  sourceCurrency: string,
  destinationCurrency: string,
  options: { limit?: number; skip?: number; session?: ClientSession } = {}
) => {
  const { limit = 100, skip = 0, session } = options;
  return await IntegrationConversion.find({
    workspaceId,
    sourceCurrency: sourceCurrency.toUpperCase(),
    destinationCurrency: destinationCurrency.toUpperCase(),
    environment: 'sandbox'
  })
    .limit(limit)
    .skip(skip)
    .sort({ createdAt: -1 })
    .session(session || null);
};

export const getExpiredQuotes = async (options: { limit?: number; session?: ClientSession } = {}) => {
  const { limit = 100, session } = options;
  const now = new Date();
  return await IntegrationConversion.find({
    status: 'quoted',
    quoteExpiresAt: { $lte: now },
    environment: 'sandbox'
  })
    .limit(limit)
    .sort({ quoteExpiresAt: 1 })
    .session(session || null);
};

export const updateIntegrationConversion = async (
  id: string | Types.ObjectId,
  data: Partial<IntegrationConversionAttributes>,
  session?: ClientSession
) => {
  return await IntegrationConversion.findByIdAndUpdate(id, data, { new: true, session });
};

export const deleteIntegrationConversion = async (id: string | Types.ObjectId, session?: ClientSession) => {
  return await IntegrationConversion.findByIdAndDelete(id, { session });
};

export const countIntegrationConversions = async (
  filter: Partial<Record<keyof IntegrationConversionAttributes, any>> = {},
  session?: ClientSession
) => {
  filter.environment = 'sandbox';
  return await IntegrationConversion.countDocuments(filter).session(session || null);
};
