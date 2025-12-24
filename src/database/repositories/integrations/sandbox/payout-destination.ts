import { Types, ClientSession } from 'mongoose';
import IntegrationPayoutDestination, {
  IntegrationPayoutDestinationAttributes
} from '../../../models/integrations/payout-destination';

export const createIntegrationPayoutDestination = async (
  data: Partial<IntegrationPayoutDestinationAttributes>,
  session?: ClientSession
) => {
  data.environment = 'sandbox';
  const payoutDestination = new IntegrationPayoutDestination(data);
  return await payoutDestination.save({ session });
};

export const getAllIntegrationPayoutDestinations = async (
  filter: Partial<Record<keyof IntegrationPayoutDestinationAttributes, any>> = {},
  options: { limit?: number; skip?: number; sort?: any; session?: ClientSession } = {}
) => {
  filter.environment = 'sandbox';
  const { limit = 100, skip = 0, sort = { createdAt: -1 }, session } = options;
  return await IntegrationPayoutDestination.find({ ...filter, isDeleted: false })
    .limit(limit)
    .skip(skip)
    .sort(sort)
    .session(session || null);
};

export const getOneIntegrationPayoutDestination = async (
  filter: Partial<Record<keyof IntegrationPayoutDestinationAttributes, any>>,
  session?: ClientSession
) => {
  filter.environment = 'sandbox';
  return await IntegrationPayoutDestination.findOne({ ...filter, isDeleted: false }).session(session || null);
};

export const getIntegrationPayoutDestinationById = async (id: string | Types.ObjectId, session?: ClientSession) => {
  return await IntegrationPayoutDestination.findOne({ _id: id, isDeleted: false, environment: 'sandbox' }).session(
    session || null
  );
};

export const getIntegrationPayoutDestinationByProvider = async (
  workspaceId: string | Types.ObjectId,
  provider: string,
  providerDestinationId: string,
  session?: ClientSession
) => {
  return await IntegrationPayoutDestination.findOne({
    workspaceId,
    provider,
    providerDestinationId,
    isDeleted: false,
    environment: 'sandbox'
  }).session(session || null);
};

export const getIntegrationPayoutDestinationsByUser = async (
  integrationUserId: string | Types.ObjectId,
  destinationType?: string,
  session?: ClientSession
) => {
  const filter: any = { integrationUserId, isDeleted: false, environment: 'sandbox' };
  if (destinationType) filter.destinationType = destinationType;
  return await IntegrationPayoutDestination.find(filter)
    .sort({ createdAt: -1 })
    .session(session || null);
};

export const getFavoritePayoutDestinations = async (integrationUserId: string | Types.ObjectId, session?: ClientSession) => {
  return await IntegrationPayoutDestination.find({
    integrationUserId,
    isFavorite: true,
    isDeleted: false,
    environment: 'sandbox'
  })
    .sort({ lastUsedAt: -1 })
    .session(session || null);
};

export const updateIntegrationPayoutDestination = async (
  id: string | Types.ObjectId,
  data: Partial<IntegrationPayoutDestinationAttributes>,
  session?: ClientSession
) => {
  return await IntegrationPayoutDestination.findByIdAndUpdate(id, data, { new: true, session });
};

export const deleteIntegrationPayoutDestination = async (
  id: string | Types.ObjectId,
  hardDelete: boolean = false,
  session?: ClientSession
) => {
  if (hardDelete) {
    return await IntegrationPayoutDestination.findByIdAndDelete(id, { session });
  }
  return await IntegrationPayoutDestination.findByIdAndUpdate(id, { isDeleted: true, isActive: false }, { new: true, session });
};

export const countIntegrationPayoutDestinations = async (
  filter: Partial<Record<keyof IntegrationPayoutDestinationAttributes, any>> = {},
  session?: ClientSession
) => {
  filter.environment = 'sandbox';
  return await IntegrationPayoutDestination.countDocuments({ ...filter, isDeleted: false }).session(session || null);
};
