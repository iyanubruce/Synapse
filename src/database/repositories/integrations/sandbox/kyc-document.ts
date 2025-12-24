import { Types, ClientSession } from 'mongoose';
import IntegrationKycDocument, { IntegrationKycDocumentAttributes } from '../../../models/integrations/kyc-document';

export const createIntegrationKycDocument = async (data: Partial<IntegrationKycDocumentAttributes>, session?: ClientSession) => {
  data.environment = 'sandbox';
  const document = new IntegrationKycDocument(data);
  return await document.save({ session });
};

export const getAllIntegrationKycDocuments = async (
  filter: Partial<Record<keyof IntegrationKycDocumentAttributes, any>> = {},
  options: { limit?: number; skip?: number; sort?: any; session?: ClientSession } = {}
) => {
  filter.environment = 'sandbox';
  const { limit = 100, skip = 0, sort = { createdAt: -1 }, session } = options;
  return await IntegrationKycDocument.find({ ...filter, isDeleted: false })
    .limit(limit)
    .skip(skip)
    .sort(sort)
    .session(session || null);
};

export const getOneIntegrationKycDocument = async (
  filter: Partial<Record<keyof IntegrationKycDocumentAttributes, any>>,
  session?: ClientSession
) => {
  filter.environment = 'sandbox';
  return await IntegrationKycDocument.findOne({ ...filter, isDeleted: false }).session(session || null);
};

export const getIntegrationKycDocumentById = async (id: string | Types.ObjectId, session?: ClientSession) => {
  return await IntegrationKycDocument.findOne({ _id: id, environment: 'sandbox', isDeleted: false }).session(session || null);
};

export const getIntegrationKycDocumentByProvider = async (
  workspaceId: string | Types.ObjectId,
  provider: string,
  providerDocumentId: string,
  session?: ClientSession
) => {
  return await IntegrationKycDocument.findOne({
    workspaceId,
    provider,
    providerDocumentId,
    isDeleted: false,
    environment: 'sandbox'
  }).session(session || null);
};

export const getIntegrationKycDocumentsByUser = async (
  integrationUserId: string | Types.ObjectId,
  documentType?: string,
  session?: ClientSession
) => {
  const filter: any = { integrationUserId, isDeleted: false, environment: 'sandbox' };
  if (documentType) filter.documentType = documentType;
  return await IntegrationKycDocument.find(filter)
    .sort({ createdAt: -1 })
    .session(session || null);
};

export const updateIntegrationKycDocument = async (
  id: string | Types.ObjectId,
  data: Partial<IntegrationKycDocumentAttributes>,
  session?: ClientSession
) => {
  return await IntegrationKycDocument.findByIdAndUpdate(id, data, { new: true, session });
};

export const deleteIntegrationKycDocument = async (
  id: string | Types.ObjectId,
  hardDelete: boolean = false,
  session?: ClientSession
) => {
  if (hardDelete) {
    return await IntegrationKycDocument.findByIdAndDelete(id, { session });
  }
  return await IntegrationKycDocument.findByIdAndUpdate(id, { isDeleted: true, isActive: false }, { new: true, session });
};

export const countIntegrationKycDocuments = async (
  filter: Partial<Record<keyof IntegrationKycDocumentAttributes, any>> = {},
  session?: ClientSession
) => {
  filter.environment = 'sandbox';
  return await IntegrationKycDocument.countDocuments({ ...filter, isDeleted: false }).session(session || null);
};
