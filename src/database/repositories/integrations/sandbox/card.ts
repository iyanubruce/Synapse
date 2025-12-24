import { Types, ClientSession } from 'mongoose';
import IntegrationCard, { IntegrationCardAttributes } from '../../../models/integrations/card';

export const createIntegrationCard = async (data: Partial<IntegrationCardAttributes>, session?: ClientSession) => {
  data.environment = 'sandbox';
  const card = new IntegrationCard(data);
  return await card.save({ session });
};

export const getAllIntegrationCards = async (
  filter: Partial<Record<keyof IntegrationCardAttributes, any>> = {},
  options: { limit?: number; skip?: number; sort?: any; session?: ClientSession } = {}
) => {
  filter.environment = 'sandbox';
  const { limit = 100, skip = 0, sort = { createdAt: -1 }, session } = options;
  return await IntegrationCard.find({ ...filter, isDeleted: false })
    .limit(limit)
    .skip(skip)
    .sort(sort)
    .session(session || null);
};

export const getOneIntegrationCard = async (
  filter: Partial<Record<keyof IntegrationCardAttributes, any>>,
  session?: ClientSession
) => {
  filter.environment = 'sandbox';
  return await IntegrationCard.findOne({ ...filter, isDeleted: false }).session(session || null);
};

export const getIntegrationCardById = async (id: string | Types.ObjectId, session?: ClientSession) => {
  return await IntegrationCard.findOne({ _id: id, isDeleted: false, environment: 'sandbox' }).session(session || null);
};

export const getIntegrationCardByProvider = async (
  workspaceId: string | Types.ObjectId,
  provider: string,
  providerCardId: string,
  session?: ClientSession
) => {
  return await IntegrationCard.findOne({
    workspaceId,
    provider,
    providerCardId,
    isDeleted: false,
    environment: 'sandbox'
  }).session(session || null);
};

export const getIntegrationCardByProviderId = async (providerId: string, session?: ClientSession) => {
  return await IntegrationCard.findOne({ providerCardId: providerId, isDeleted: false, environment: 'sandbox' }).session(
    session || null
  );
};
export const getIntegrationCardsByUser = async (
  integrationUserId: string | Types.ObjectId,
  cardType?: string,
  session?: ClientSession
) => {
  const filter: any = { integrationUserId, isDeleted: false, environment: 'sandbox' };
  if (cardType) filter.cardType = cardType;
  return await IntegrationCard.find(filter)
    .sort({ createdAt: -1 })
    .session(session || null);
};

export const updateIntegrationCard = async (
  id: string | Types.ObjectId,
  data: Partial<IntegrationCardAttributes>,
  session?: ClientSession
) => {
  return await IntegrationCard.findByIdAndUpdate(id, data, { new: true, session });
};

export const deleteIntegrationCard = async (
  id: string | Types.ObjectId,
  hardDelete: boolean = false,
  session?: ClientSession
) => {
  if (hardDelete) {
    return await IntegrationCard.findByIdAndDelete(id, { session });
  }
  return await IntegrationCard.findByIdAndUpdate(id, { isDeleted: true, isActive: false }, { new: true, session });
};

export const countIntegrationCards = async (
  filter: Partial<Record<keyof IntegrationCardAttributes, any>> = {},
  session?: ClientSession
) => {
  filter.environment = 'sandbox';
  return await IntegrationCard.countDocuments({ ...filter, isDeleted: false }).session(session || null);
};
