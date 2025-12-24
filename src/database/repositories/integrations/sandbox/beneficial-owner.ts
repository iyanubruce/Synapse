import { Types, ClientSession } from 'mongoose';
import IntegrationBeneficialOwner, { IntegrationBeneficialOwnerAttributes } from '../../../models/integrations/beneficial-owner';

export const createIntegrationBeneficialOwner = async (
  data: Partial<IntegrationBeneficialOwnerAttributes>,
  session?: ClientSession
) => {
  data.environment = 'sandbox';
  const beneficialOwner = new IntegrationBeneficialOwner(data);
  return await beneficialOwner.save({ session });
};

export const getAllIntegrationBeneficialOwners = async (
  filter: Partial<Record<keyof IntegrationBeneficialOwnerAttributes, any>> = {},
  options: { limit?: number; skip?: number; sort?: any; session?: ClientSession } = {}
) => {
  filter.environment = 'sandbox';
  const { limit = 100, skip = 0, sort = { createdAt: -1 }, session } = options;
  return await IntegrationBeneficialOwner.find({ ...filter, isDeleted: false })
    .limit(limit)
    .skip(skip)
    .sort(sort)
    .session(session || null);
};

export const getOneIntegrationBeneficialOwner = async (
  filter: Partial<Record<keyof IntegrationBeneficialOwnerAttributes, any>>,
  session?: ClientSession
) => {
  filter.environment = 'sandbox';
  return await IntegrationBeneficialOwner.findOne({ ...filter, isDeleted: false }).session(session || null);
};

export const getIntegrationBeneficialOwnerById = async (id: string | Types.ObjectId, session?: ClientSession) => {
  return await IntegrationBeneficialOwner.findOne({ _id: id, isDeleted: false, environment: 'sandbox' }).session(session || null);
};

export const getIntegrationBeneficialOwnerByProvider = async (
  workspaceId: string | Types.ObjectId,
  provider: string,
  providerUboId: string,
  session?: ClientSession
) => {
  return await IntegrationBeneficialOwner.findOne({
    workspaceId,
    provider,
    providerUboId,
    isDeleted: false,
    environment: 'sandbox'
  }).session(session || null);
};

export const getIntegrationBeneficialOwnersByUser = async (
  integrationUserId: string | Types.ObjectId,
  session?: ClientSession
) => {
  return await IntegrationBeneficialOwner.find({
    integrationUserId,
    isDeleted: false,
    environment: 'sandbox'
  })
    .sort({ createdAt: -1 })
    .session(session || null);
};

export const getIntegrationBeneficialOwnersByBusiness = async (
  providerBusinessId: string,
  provider: string,
  session?: ClientSession
) => {
  return await IntegrationBeneficialOwner.find({
    providerBusinessId,
    provider,
    isDeleted: false,
    environment: 'sandbox'
  })
    .sort({ createdAt: -1 })
    .session(session || null);
};

export const updateIntegrationBeneficialOwner = async (
  id: string | Types.ObjectId,
  data: Partial<IntegrationBeneficialOwnerAttributes>,
  session?: ClientSession
) => {
  return await IntegrationBeneficialOwner.findByIdAndUpdate(id, data, { new: true, session });
};

export const deleteIntegrationBeneficialOwner = async (
  id: string | Types.ObjectId,
  hardDelete: boolean = false,
  session?: ClientSession
) => {
  if (hardDelete) {
    return await IntegrationBeneficialOwner.findByIdAndDelete(id, { session });
  }
  return await IntegrationBeneficialOwner.findByIdAndUpdate(id, { isDeleted: true, isActive: false }, { new: true, session });
};

export const countIntegrationBeneficialOwners = async (
  filter: Partial<Record<keyof IntegrationBeneficialOwnerAttributes, any>> = {}
) => {
  filter.environment = 'sandbox';
  return await IntegrationBeneficialOwner.countDocuments({ ...filter, isDeleted: false });
};
