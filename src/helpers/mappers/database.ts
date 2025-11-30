import { IntegrationAccountType, IntegrationKycStatus, IntegrationProvider } from '../../constants/integrations';
import { IntegrationUserAttributes } from '../../database/models/integrations/user';
import { IntegrationKycAttributes } from '../../database/models/integrations/kyc';
import { IntegrationKycDocumentAttributes } from '../../database/models/integrations/kyc-document';
import { IntegrationBeneficialOwnerAttributes } from '../../database/models/integrations/beneficial-owner';
import * as UnifiedTypes from '../../interfaces/unified';
import { Doc } from 'zod/v4/core';
import { DocumentStatus } from '../../interfaces/unified';
import { Types } from 'mongoose';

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

/**
 * Maps database IntegrationBeneficialOwner to UnifiedUbo format
 */
export function mapDatabaseUboToUnifiedUbo(ubo: IntegrationBeneficialOwnerAttributes): UnifiedTypes.UnifiedUbo {
  return {
    id: ubo._id.toString(),
    provider: ubo.provider as UnifiedTypes.ProviderTypeString,
    businessId: ubo.providerBusinessId || ubo.integrationUserId.toString(),
    personId: ubo.providerData?.personId,

    role: ubo.role,
    roles: ubo.providerData?.roles as ('UBO' | 'DIRECTOR' | 'REPRESENTATIVE' | 'SHAREHOLDER')[] | undefined,
    businessTitle: ubo.title,

    firstName: ubo.firstName,
    firstNameLocal: ubo.providerData?.firstNameLocal,
    middleName: ubo.middleName,
    middleNameLocal: ubo.providerData?.middleNameLocal,
    lastName: ubo.lastName,
    lastNameLocal: ubo.providerData?.lastNameLocal,
    dateOfBirth: ubo.dateOfBirth,
    gender: ubo.providerData?.gender as 'M' | 'F' | undefined,

    // Contact information
    email: ubo.email,
    phone: ubo.phone,

    // Address
    address: ubo.address
      ? {
          line1: ubo.address.line1,
          line2: ubo.address.line2,
          city: ubo.address.city,
          state: ubo.address.state,
          stateProvinceRegion: ubo.address.state,
          country: ubo.address.country,
          postalCode: ubo.address.postalCode || ubo.address.zipCode
        }
      : undefined,

    // Nationality and place of birth
    nationality: ubo.nationality,
    countryOfBirth: ubo.providerData?.countryOfBirth,
    stateOfBirth: ubo.providerData?.stateOfBirth,
    placeOfBirth: ubo.providerData?.placeOfBirth,

    // Tax information
    taxIdentificationNumber: ubo.taxId,
    taxResidenceCountry: ubo.providerData?.taxResidenceCountry,

    // Government ID
    govIdType: ubo.identificationType as 'PASSPORT' | 'ID_CARD' | 'DRIVERS' | undefined,
    govIdCountry: ubo.providerData?.govIdCountry,
    govIdNumber: ubo.identificationNumber,
    govIdFrontUrl: ubo.providerData?.govIdFrontUrl,
    govIdBackUrl: ubo.providerData?.govIdBackUrl,
    govIdIssuanceDate: ubo.providerData?.govIdIssuanceDate,
    govIdExpirationDate: ubo.providerData?.govIdExpirationDate,
    govIdIssuanceAuthority: ubo.providerData?.govIdIssuanceAuthority,

    // Proof of address
    proofOfAddressType: ubo.providerData?.proofOfAddressType as
      | 'UTILITY_BILL'
      | 'BANK_STATEMENT'
      | 'RENTAL_AGREEMENT'
      | 'TAX_DOCUMENT'
      | undefined,
    proofOfAddressUrl: ubo.providerData?.proofOfAddressUrl,

    // Authorization and supplementary documents
    authLetterUrl: ubo.providerData?.authLetterUrl,
    supplementaryInfo: ubo.providerData?.supplementaryInfo,
    supplementaryUrl: ubo.providerData?.supplementaryUrl,

    // Ownership and control
    share: ubo.ownershipPercentage,
    shareProportion: ubo.ownershipPercentage,
    hasOwnership:
      ubo.providerData?.hasOwnership !== undefined ? ubo.providerData.hasOwnership : ubo.ownershipPercentage ? true : undefined,
    hasControl: ubo.providerData?.hasControl,
    isSigner: ubo.providerData?.isSigner,

    // Relationship tracking
    relationshipEstablishedAt: ubo.providerData?.relationshipEstablishedAt,

    // Documents - would need to be loaded separately if needed
    documents: undefined,

    // Timestamps
    createdAt: ubo.createdAt?.toISOString(),
    updatedAt: ubo.updatedAt?.toISOString(),

    // Raw provider response
    raw: ubo.raw
  };
}

/**
 * Maps database IntegrationAccount to UnifiedBankAccount format
 */
export function mapDatabaseAccountToUnified(account: any): UnifiedTypes.UnifiedBankAccount {
  return {
    id: account.providerAccountId || account._id.toString(),
    provider: account.provider as UnifiedTypes.ProviderType,
    holderId: account.integrationUserId.toString(),
    holderType: account.holderType || 'person',

    // Account identification
    accountNumber: account.accountNumber || '',
    accountName: account.holderName,
    routingNumber: account.routingNumber,
    iban: account.iban,
    swiftCode: account.swiftCode,

    // Bank information
    bankName: account.bankName,
    bankCode: account.bankCode,

    // Account details
    label: account.providerData?.label,
    currency: account.currency || 'USD',
    currencySettlement: account.providerData?.currencySettlement,
    balance: account.balance?.available || account.balance?.current,
    creditPending: account.providerData?.creditPending,
    debitPending: account.providerData?.debitPending,

    // Account type and kind
    accountType: account.providerData?.accountType,
    type: account.accountType,
    kind: account.providerData?.kind,

    // Status and configuration
    status: account.status as UnifiedTypes.AccountStatus,
    statusDescription: account.providerData?.statusDescription,
    blockExpiry: account.providerData?.blockExpiry,
    autosweepEnabled: account.providerData?.autosweepEnabled,
    whitelistEnabled: account.whitelisted,

    // Whitelist destinations
    whitelist: account.whitelistedAccounts?.map((item: any) => ({
      id: item.itemId,
      accountNumber: item.accountNumber,
      accountName: item.accountName,
      bankId: item.bankCode,
      bankCode: item.bankCode
    })),

    // Flags
    isDeleted: account.isDeleted,

    // Timestamps
    createdAt: account.createdAt?.toISOString() || new Date().toISOString(),
    updatedAt: account.updatedAt?.toISOString(),

    // Metadata
    meta: account.providerData?.meta,

    // Raw provider response
    raw: account.raw
  };
}

/**
 * Maps database whitelist account to UnifiedWhitelistAccount format
 */
export function mapDatabaseWhitelistAccountToUnified(whitelistAccount: any): UnifiedTypes.WhitelistAccount {
  return {
    id: whitelistAccount.itemId,
    accountNumber: whitelistAccount.accountNumber,
    accountName: whitelistAccount.accountName,
    bankId: whitelistAccount.bankId,
    bankCode: whitelistAccount.bankCode
  };
}

/**
 * Maps ListBankAccountsRequestData filters to database query filter
 */
export function buildBankAccountFilter(
  workspaceId: string,
  provider: IntegrationProvider,
  data: UnifiedTypes.ListBankAccountsRequestData,
  userId?: string
): any {
  const filter: any = {
    workspaceId: new Types.ObjectId(workspaceId),
    provider,
    type: IntegrationAccountType.Bank
  };

  // Add userId filter if provided
  if (userId) {
    filter.integrationUserId = new Types.ObjectId(userId);
  }

  // Apply optional filters from request data
  if (data.status) {
    filter.status = data.status;
  }

  if (data.currency) {
    filter.currency = data.currency;
  }

  if (data.holder_type) {
    filter.holderType = data.holder_type;
  }

  if (data.settlement_currency) {
    filter['providerData.currencySettlement'] = data.settlement_currency;
  }

  if (data.label) {
    filter['providerData.label'] = data.label;
  }

  if (data.kind) {
    filter['providerData.kind'] = data.kind;
  }

  if (data.type) {
    filter.accountType = data.type;
  }

  if (data.provider) {
    filter['providerData.provider_type'] = data.provider;
  }

  if (data.autosweep_enabled !== undefined) {
    filter.autosweepEnabled = data.autosweep_enabled;
  }

  // Filter by createdAt date range
  if (data.created_at_from || data.created_at_to) {
    filter.createdAt = {};
    if (data.created_at_from) {
      filter.createdAt.$gte = new Date(data.created_at_from);
    }
    if (data.created_at_to) {
      filter.createdAt.$lte = new Date(data.created_at_to);
    }
  }

  // Filter by updatedAt date range
  if (data.updated_at_from || data.updated_at_to) {
    filter.updatedAt = {};
    if (data.updated_at_from) {
      filter.updatedAt.$gte = new Date(data.updated_at_from);
    }
    if (data.updated_at_to) {
      filter.updatedAt.$lte = new Date(data.updated_at_to);
    }
  }

  return filter;
}
