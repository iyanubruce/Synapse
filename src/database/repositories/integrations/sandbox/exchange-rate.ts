import { Types, ClientSession } from 'mongoose';
import IntegrationExchangeRate, { IntegrationExchangeRateAttributes } from '../../../models/integrations/exchange-rate';

export const createIntegrationExchangeRate = async (
  data: Partial<IntegrationExchangeRateAttributes>,
  session?: ClientSession
) => {
  data.environment = 'sandbox';
  const exchangeRate = new IntegrationExchangeRate(data);
  return await exchangeRate.save({ session });
};

export const getAllIntegrationExchangeRates = async (
  filter: Partial<Record<keyof IntegrationExchangeRateAttributes, any>> = {},
  options: { limit?: number; skip?: number; sort?: any; session?: ClientSession } = {}
) => {
  filter.environment = 'sandbox';
  const { limit = 100, skip = 0, sort = { validFrom: -1 }, session } = options;
  return await IntegrationExchangeRate.find(filter)
    .limit(limit)
    .skip(skip)
    .sort(sort)
    .session(session || null);
};

export const getOneIntegrationExchangeRate = async (
  filter: Partial<Record<keyof IntegrationExchangeRateAttributes, any>>,
  session?: ClientSession
) => {
  filter.environment = 'sandbox';
  return await IntegrationExchangeRate.findOne(filter).session(session || null);
};

export const getIntegrationExchangeRateById = async (id: string | Types.ObjectId, session?: ClientSession) => {
  return await IntegrationExchangeRate.findOne({ _id: id, environment: 'sandbox' }).session(session || null);
};

export const getCurrentExchangeRate = async (
  workspaceId: string | Types.ObjectId,
  provider: string,
  sourceCurrency: string,
  destinationCurrency: string,
  session?: ClientSession
) => {
  const now = new Date();
  return await IntegrationExchangeRate.findOne({
    workspaceId,
    provider,
    sourceCurrency: sourceCurrency.toUpperCase(),
    destinationCurrency: destinationCurrency.toUpperCase(),
    isActive: true,
    validFrom: { $lte: now },
    environment: 'sandbox',
    $or: [{ validUntil: { $exists: false } }, { validUntil: { $gte: now } }]
  })
    .sort({ validFrom: -1 })
    .session(session || null);
};

export const getExchangeRateHistory = async (
  workspaceId: string | Types.ObjectId,
  provider: string,
  sourceCurrency: string,
  destinationCurrency: string,
  options: { limit?: number; skip?: number; session?: ClientSession } = {}
) => {
  const { limit = 100, skip = 0, session } = options;
  return await IntegrationExchangeRate.find({
    workspaceId,
    provider,
    sourceCurrency: sourceCurrency.toUpperCase(),
    environment: 'sandbox',
    destinationCurrency: destinationCurrency.toUpperCase()
  })
    .limit(limit)
    .skip(skip)
    .sort({ validFrom: -1 })
    .session(session || null);
};

export const updateIntegrationExchangeRate = async (
  id: string | Types.ObjectId,
  data: Partial<IntegrationExchangeRateAttributes>,
  session?: ClientSession
) => {
  return await IntegrationExchangeRate.findByIdAndUpdate(id, data, { new: true, session });
};

export const deleteIntegrationExchangeRate = async (id: string | Types.ObjectId, session?: ClientSession) => {
  return await IntegrationExchangeRate.findByIdAndDelete(id, { session });
};

export const deactivateExchangeRate = async (id: string | Types.ObjectId, session?: ClientSession) => {
  return await IntegrationExchangeRate.findByIdAndUpdate(id, { isActive: false, validUntil: new Date() }, { new: true, session });
};

export const countIntegrationExchangeRates = async (
  filter: Partial<Record<keyof IntegrationExchangeRateAttributes, any>> = {},
  session?: ClientSession
) => {
  filter.environment = 'sandbox';
  return await IntegrationExchangeRate.countDocuments(filter).session(session || null);
};
