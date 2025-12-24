import IntegrationKyc, { IntegrationKycAttributes } from '../../../models/integrations/kyc';
import { Types, ClientSession } from 'mongoose';
import { IntegrationProvider, IntegrationKycStatus } from '../../../../constants/integrations';

/**
 * Create a new KYC record
 */
export const createIntegrationKyc = async (
  data: Partial<IntegrationKycAttributes>,
  session?: ClientSession
): Promise<IntegrationKycAttributes> => {
  data.environment = 'sandbox';
  const kyc = new IntegrationKyc(data);
  return await kyc.save({ session });
};

/**
 * Get KYC record by ID
 */
export const getIntegrationKycById = async (
  kycId: Types.ObjectId | string,
  session?: ClientSession
): Promise<IntegrationKycAttributes | null> => {
  return await IntegrationKyc.findById(kycId).session(session || null);
};

/**
 * Get KYC record by user and provider
 */
export const getIntegrationKycByUserAndProvider = async (
  userId: Types.ObjectId | string,
  provider: IntegrationProvider,
  session?: ClientSession
): Promise<IntegrationKycAttributes | null> => {
  return await IntegrationKyc.findOne({
    userId,
    provider,
    isDeleted: false,
    environment: 'sandbox'
  }).session(session || null);
};

/**
 * Get KYC record by workspace, provider, and provider user ID
 */
export const getIntegrationKycByProvider = async (
  workspaceId: Types.ObjectId | string,
  provider: IntegrationProvider,
  providerUserId: string,
  session?: ClientSession
): Promise<IntegrationKycAttributes | null> => {
  return await IntegrationKyc.findOne({
    workspaceId,
    provider,
    providerUserId,
    isDeleted: false,
    environment: 'sandbox'
  }).session(session || null);
};

/**
 * Get all KYC records for a workspace with filters
 */
export const getAllIntegrationKyc = async (
  filters: {
    workspaceId: Types.ObjectId | string;
    provider?: IntegrationProvider;
    kycStatus?: IntegrationKycStatus;
    userId?: Types.ObjectId | string;
  },
  options?: {
    limit?: number;
    skip?: number;
    sort?: any;
    session?: ClientSession;
  }
): Promise<IntegrationKycAttributes[]> => {
  const query: any = {
    workspaceId: filters.workspaceId,
    isDeleted: false,
    environment: 'sandbox'
  };

  if (filters.provider) {
    query.provider = filters.provider;
  }

  if (filters.kycStatus) {
    query.kycStatus = filters.kycStatus;
  }

  if (filters.userId) {
    query.userId = filters.userId;
  }

  let queryBuilder = IntegrationKyc.find(query);

  if (options?.sort) {
    queryBuilder = queryBuilder.sort(options.sort);
  }

  if (options?.skip) {
    queryBuilder = queryBuilder.skip(options.skip);
  }

  if (options?.limit) {
    queryBuilder = queryBuilder.limit(options.limit);
  }

  if (options?.session) {
    queryBuilder = queryBuilder.session(options.session);
  }

  return await queryBuilder.exec();
};

/**
 * Update KYC record
 */
export const updateIntegrationKyc = async (
  kycId: Types.ObjectId | string,
  data: Partial<IntegrationKycAttributes>,
  session?: ClientSession
): Promise<IntegrationKycAttributes | null> => {
  return await IntegrationKyc.findByIdAndUpdate(kycId, data, { new: true, session });
};

/**
 * Delete KYC record (soft delete)
 */
export const deleteIntegrationKyc = async (
  kycId: Types.ObjectId | string,
  session?: ClientSession
): Promise<IntegrationKycAttributes | null> => {
  return await IntegrationKyc.findByIdAndUpdate(kycId, { isDeleted: true, isActive: false }, { new: true, session });
};

/**
 * Count KYC records by status
 */
export const countIntegrationKycByStatus = async (
  workspaceId: Types.ObjectId | string,
  provider?: IntegrationProvider,
  session?: ClientSession
): Promise<Record<string, number>> => {
  const matchStage: any = {
    workspaceId: new Types.ObjectId(workspaceId.toString()),
    isDeleted: false,
    environment: 'sandbox'
  };

  if (provider) {
    matchStage.provider = provider;
  }

  const aggregateOptions = session
    ? [{ $match: matchStage }, { $group: { _id: '$kycStatus', count: { $sum: 1 } } }]
    : [{ $match: matchStage }, { $group: { _id: '$kycStatus', count: { $sum: 1 } } }];

  const result = session
    ? await IntegrationKyc.aggregate(aggregateOptions).session(session)
    : await IntegrationKyc.aggregate(aggregateOptions);

  const statusCounts: Record<string, number> = {};
  result.forEach((item) => {
    statusCounts[item._id] = item.count;
  });

  return statusCounts;
};

/**
 * Get KYC records that need review (pending, incomplete, etc.)
 */
export const getKycRecordsNeedingReview = async (
  workspaceId: Types.ObjectId | string,
  provider?: IntegrationProvider,
  session?: ClientSession
): Promise<IntegrationKycAttributes[]> => {
  const query: any = {
    workspaceId,
    kycStatus: { $in: ['PENDING', 'INCOMPLETE', 'RFI_PENDING', 'UNDER_REVIEW'] },
    isDeleted: false,
    environment: 'sandbox',
    isActive: true
  };

  if (provider) {
    query.provider = provider;
  }

  return await IntegrationKyc.find(query)
    .sort({ submittedAt: 1 })
    .session(session || null);
};
