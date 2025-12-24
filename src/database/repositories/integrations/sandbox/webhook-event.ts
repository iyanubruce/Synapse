import { Types, ClientSession } from 'mongoose';
import IntegrationWebhookEvent, { IntegrationWebhookEventAttributes } from '../../../models/integrations/webhook-event';

export const createIntegrationWebhookEvent = async (
  data: Partial<IntegrationWebhookEventAttributes>,
  session?: ClientSession
) => {
  data.environment = 'sandbox';
  const webhookEvent = new IntegrationWebhookEvent(data);
  return await webhookEvent.save({ session });
};

export const getAllIntegrationWebhookEvents = async (
  filter: Partial<Record<keyof IntegrationWebhookEventAttributes, any>> = {},
  options: { limit?: number; skip?: number; sort?: any; session?: ClientSession } = {}
) => {
  filter.environment = 'sandbox';
  const { limit = 100, skip = 0, sort = { receivedAt: -1 }, session } = options;
  return await IntegrationWebhookEvent.find(filter)
    .limit(limit)
    .skip(skip)
    .sort(sort)
    .session(session || null);
};

export const getOneIntegrationWebhookEvent = async (
  filter: Partial<Record<keyof IntegrationWebhookEventAttributes, any>>,
  session?: ClientSession
) => {
  filter.environment = 'sandbox';
  return await IntegrationWebhookEvent.findOne(filter).session(session || null);
};

export const getIntegrationWebhookEventById = async (id: string | Types.ObjectId, session?: ClientSession) => {
  return await IntegrationWebhookEvent.findById(id).session(session || null);
};

export const getIntegrationWebhookEventByProvider = async (provider: string, eventId: string, session?: ClientSession) => {
  return await IntegrationWebhookEvent.findOne({
    provider,
    eventId,
    environment: 'sandbox'
  }).session(session || null);
};

export const getUnprocessedWebhookEvents = async (limit: number = 100, session?: ClientSession) => {
  return await IntegrationWebhookEvent.find({
    status: 'pending',
    processingAttempts: { $lt: 5 },
    environment: 'sandbox'
  })
    .limit(limit)
    .sort({ receivedAt: 1 })
    .session(session || null);
};

export const getFailedWebhookEvents = async (options: { limit?: number; skip?: number; session?: ClientSession } = {}) => {
  const { limit = 100, skip = 0, session } = options;
  return await IntegrationWebhookEvent.find({ status: 'failed', environment: 'sandbox' })
    .limit(limit)
    .skip(skip)
    .sort({ receivedAt: -1 })
    .session(session || null);
};

export const updateIntegrationWebhookEvent = async (
  id: string | Types.ObjectId,
  data: Partial<IntegrationWebhookEventAttributes>,
  session?: ClientSession
) => {
  return await IntegrationWebhookEvent.findByIdAndUpdate(id, data, { new: true, session });
};

export const deleteIntegrationWebhookEvent = async (id: string | Types.ObjectId, session?: ClientSession) => {
  return await IntegrationWebhookEvent.findByIdAndDelete(id, { session });
};

export const countIntegrationWebhookEvents = async (
  filter: Partial<Record<keyof IntegrationWebhookEventAttributes, any>> = {},
  session?: ClientSession
) => {
  filter.environment = 'sandbox';
  return await IntegrationWebhookEvent.countDocuments(filter).session(session || null);
};
