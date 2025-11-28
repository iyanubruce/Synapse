import { IntegrationKycStatus } from 'src/constants/integrations';
import { IntegrationUserAttributes } from '../../database/models/integrations/user';
import { IntegrationKycAttributes } from '../../database/models/integrations/kyc';
import { IntegrationKycDocumentAttributes } from '../../database/models/integrations/kyc-document';
import * as UnifiedTypes from '../../interfaces/unified';
import { Doc } from 'zod/v4/core';
import { DocumentStatus } from '../../interfaces/unified';

/**
 * Maps database IntegrationUser to UnifiedUser format
 */
export function mapDatabaseUserToUnified(user: IntegrationUserAttributes): UnifiedTypes.UnifiedUser {
  return {
    id: user.providerUserId.toString(),
    provider: user.provider,
    type: user.userType as 'individual' | 'business',
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    middleName: user.middleName,
    businessName: user.businessName,
    businessType: user.businessType,
    phone: user.phone,
    dateOfBirth: user.dateOfBirth,
    address: user.address,
    wallets: user.wallets as any,
    status: user.isActive ? 'active' : 'inactive',
    createdAt: user.createdAt?.toISOString() || '',
    updatedAt: user.updatedAt?.toISOString(),
    isDeleted: user.isDeleted,
    raw: user.raw
  };
}

/**
 * Maps database IntegrationKyc to UnifiedKyc format
 */
export function mapDatabaseKycToUnified(kyc: IntegrationKycAttributes): UnifiedTypes.UnifiedKyc {
  return {
    id: kyc._id.toString(),
    userId: kyc.userId.toString(),
    provider: kyc.provider as unknown as UnifiedTypes.ProviderType,
    providerUserId: kyc.providerUserId,
    kycStatus: kyc.kycStatus,
    kycLevel: kyc.kycLevel,
    verificationStatus: kyc.verificationStatus,
    rails: kyc.rails,
    submittedAt: kyc.submittedAt?.toISOString(),
    reviewedAt: kyc.reviewedAt?.toISOString(),
    lastUpdated: kyc.lastUpdated?.toISOString(),
    requiredDocuments: kyc.requiredDocuments,
    requiredFields: kyc.requiredFields,
    questionnaires: kyc.questionnaires?.map((q) => ({
      ...q,
      completedAt: q.completedAt?.toISOString()
    })),
    reviewDetails: kyc.reviewDetails,
    isActive: kyc.isActive,
    isDeleted: kyc.isDeleted,
    createdAt: kyc.createdAt?.toISOString() || '',
    updatedAt: kyc.updatedAt?.toISOString(),
    raw: kyc.raw
  };
}

export function parseUpdatePayload(
  payload: Partial<UnifiedTypes.UnifiedUser>,
  unifiedResponse: UnifiedTypes.CreateUserResponse | UnifiedTypes.UnifiedUser,
  existingUser: IntegrationUserAttributes
): Partial<IntegrationUserAttributes> {
  return {
    ...(payload.email && { email: payload.email }),
    ...(payload.firstName && { firstName: payload.firstName }),
    ...(payload.lastName && { lastName: payload.lastName }),
    ...(payload.middleName && { middleName: payload.middleName }),
    ...(payload.businessName && { businessName: payload.businessName }),
    ...(payload.phone && { phone: payload.phone }),
    ...(payload.address && { address: payload.address }),
    ...(payload.dateOfBirth && { dateOfBirth: payload.dateOfBirth }),
    raw: unifiedResponse.raw,
    updatedAt: new Date()
  };
}

/**
 * Maps database IntegrationUser and IntegrationKyc to UnifiedUser with embedded KYC data
 * This combines user information with their KYC verification status
 */
export function mapDatabaseUserToUnifiedKyc(
  user: IntegrationUserAttributes,
  kyc: IntegrationKycAttributes | null
): UnifiedTypes.UnifiedUser {
  const baseUser = mapDatabaseUserToUnified(user);

  // If no KYC data exists, return user without KYC fields
  if (!kyc) {
    return baseUser;
  }

  // Merge KYC data into the user object
  return {
    ...baseUser,
    // Add KYC-specific fields
    kycStatus: kyc.kycStatus as any,
    kycLevel: kyc.kycLevel as any,
    verificationStatus: kyc.verificationStatus,
    idType: kyc.idType,
    idNumber: kyc.idNumber,
    idCountry: kyc.idCountry,
    idUpload: kyc.idUpload,
    idUploadType: kyc.idUploadType,
    bankIdNumber: kyc.bankIdNumber,
    bankIdType: kyc.bankIdType,
    // Merge raw data if needed
    raw: {
      ...baseUser.raw,
      kyc: kyc.raw
    }
  };
}

/**
 * Maps database IntegrationKycDocument to UnifiedDocument format
 */
export function mapDatabaseDocumentToUnified(doc: IntegrationKycDocumentAttributes): UnifiedTypes.UnifiedDocument {
  // Map document status - use 'as any' to handle enum compatibility
  let unifiedStatus: UnifiedTypes.DocumentStatus = UnifiedTypes.DocumentStatus.Pending;
  switch (doc.status) {
    case 'approved':
      unifiedStatus = UnifiedTypes.DocumentStatus.Approved;
      break;
    case 'rejected':
      unifiedStatus = UnifiedTypes.DocumentStatus.Rejected;
      break;
    case 'under_review':
    case 'submitted':
      unifiedStatus = UnifiedTypes.DocumentStatus.UnderReview;
      break;
    default:
      unifiedStatus = UnifiedTypes.DocumentStatus.Pending;
  }

  return {
    id: doc.providerDocumentId,
    provider: doc.provider as unknown as UnifiedTypes.ProviderType,
    entityId: doc.entityId || doc.integrationUserId.toString(),
    entityType: doc.entityType as 'person' | 'business' | 'ubo' | undefined,
    type: doc.documentType,
    subType: doc.documentSubType,
    category: doc.documentCategory,
    fileName: doc.fileName,
    fileUrl: doc.fileUrl,
    fileSize: doc.fileSize,
    mimeType: doc.mimeType,
    status: unifiedStatus,
    verificationStatus: doc.verificationStatus,
    verificationNotes: doc.verificationNotes,
    documentNumber: doc.documentNumber,
    issuingCountry: doc.issuingCountry,
    issuingAuthority: doc.issuingAuthority,
    issueDate: doc.issueDate,
    expiryDate: doc.expiryDate,
    extractedData: doc.extractedData,
    uploadedAt: doc.uploadedAt?.toISOString(),
    submittedAt: doc.submittedAt?.toISOString(),
    verifiedAt: doc.verifiedAt?.toISOString(),
    createdAt: doc.createdAt?.toISOString() || '',
    updatedAt: doc.updatedAt?.toISOString(),
    raw: doc.raw
  };
}
