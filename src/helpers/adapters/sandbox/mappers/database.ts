import {
  IntegrationAccountType,
  IntegrationKycStatus,
  IntegrationProvider,
  IntegrationTransactionCategory
} from '../../../../constants/integrations';
import { IntegrationUserAttributes } from '../../../../database/models/integrations/user';
import { IntegrationKycAttributes } from '../../../../database/models/integrations/kyc';
import { IntegrationKycDocumentAttributes } from '../../../../database/models/integrations/kyc-document';
import { IntegrationBeneficialOwnerAttributes } from '../../../../database/models/integrations/beneficial-owner';
import { IntegrationAccountAttributes } from '../../../../database/models/integrations/account';
import { IntegrationTransactionAttributes } from '../../../../database/models/integrations/transaction';
import { IntegrationPayoutDestinationAttributes } from '../../../../database/models/integrations/payout-destination';
import * as UnifiedTypes from '../../../../interfaces/unified';
import { Types } from 'mongoose';
import * as HifibridgeInterfaces from '../../../../interfaces/hifi-bridge';

/**
 * Maps database IntegrationUser to UnifiedUser format
 */
export function mapDatabaseUserToUnified(user: IntegrationUserAttributes): UnifiedTypes.UnifiedUser {
  return {
    id: user._id.toString(),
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
  console.log(payload.firstName);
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
 * Maps database IntegrationUser to UnifiedCardUser format
 * Used specifically for virtual card users in Brails integration
 */
export function mapDatabaseUserToUnifiedCardUser(user: IntegrationUserAttributes): UnifiedTypes.UnifiedCardUser {
  return {
    id: user._id.toString(),
    provider: user.provider as UnifiedTypes.ProviderTypeString,
    customerEmail: user.email || '',
    firstName: user.firstName || '',
    lastName: user.lastName || '',
    phoneNumber: user.phone || '',
    dateOfBirth: user.dateOfBirth,
    idNumber: user.raw?.idNumber || user.raw?.id_number || '',
    idType: user.raw?.idType || user.raw?.id_type || '',
    bvn: user.raw?.bvn || user.raw?.bankIdNumber,
    userPhoto: user.raw?.userPhoto || user.raw?.user_photo,
    address: user.address
      ? {
          line1: user.address.line1 || '',
          houseName: user.address.line2 || user.raw?.houseName,
          city: user.address.city || '',
          state: user.address.state || '',
          zipCode: user.address.postalCode || user.address.zipCode || ''
        }
      : undefined,
    status: user.isActive ? 'active' : 'inactive',
    createdAt: user.createdAt?.toISOString() || new Date().toISOString(),
    updatedAt: user.updatedAt?.toISOString(),
    raw: user.raw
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
      ...baseUser.raw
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
    id: doc._id.toString(),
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
    id: account._id.toString(),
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
  if (userId || data.userId) {
    filter.integrationUserId = new Types.ObjectId(userId || data.userId);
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

/**
 * Maps ListVirtualAccountsRequestData filters to database query filter
 */
export function buildVirtualAccountFilter(
  workspaceId: string,
  provider: IntegrationProvider,
  filters?: UnifiedTypes.ListVirtualAccountsRequestData
): any {
  const filter: any = {
    workspaceId: new Types.ObjectId(workspaceId),
    provider,
    accountType: IntegrationAccountType.Virtual,
    isDeleted: false
  };

  if (!filters) return filter;

  // User filters
  if (filters.userId) {
    filter.integrationUserId = new Types.ObjectId(filters.userId);
  }

  if (filters.userId) {
    filter['providerData.userId'] = filters.userId;
  }

  // Account filters
  if (filters.accountNumber) {
    filter.accountNumber = filters.accountNumber;
  }

  if (filters.accountName) {
    filter['providerData.accountName'] = filters.accountName;
  }

  if (filters.reference) {
    filter['providerData.reference'] = filters.reference;
  }

  if (filters.currency) {
    filter.currency = filters.currency;
  }

  if (filters.status) {
    filter.status = filters.status;
  }

  // Virtual account specific filters
  if (filters.virtualAccountType) {
    filter.virtualAccountType = filters.virtualAccountType;
  }

  // HiFi Bridge specific filters
  if (filters.sourceCurrency) {
    filter['providerData.source.currency'] = filters.sourceCurrency;
  }

  if (filters.destinationCurrency) {
    filter['providerData.destination.currency'] = filters.destinationCurrency;
  }

  if (filters.destinationChain) {
    filter['providerData.destination.chain'] = filters.destinationChain;
  }

  // Bank filters
  if (filters.bankName) {
    filter.bankName = filters.bankName;
  }

  if (filters.bankCode) {
    filter.bankCode = filters.bankCode;
  }

  // Status filters
  if (filters.isActive !== undefined) {
    filter.isActive = filters.isActive;
  }

  if (filters.isDeleted !== undefined) {
    filter.isDeleted = filters.isDeleted;
  }

  if (filters.isPrimary !== undefined) {
    filter.isPrimary = filters.isPrimary;
  }

  // Date range filters
  if (filters.createdBefore) {
    filter.createdAt = { ...filter.createdAt, $lte: new Date(filters.createdBefore) };
  }

  if (filters.createdAfter) {
    filter.createdAt = { ...filter.createdAt, $gte: new Date(filters.createdAfter) };
  }

  if (filters.createdAtFrom) {
    filter.createdAt = {
      ...filter.createdAt,
      $gte: typeof filters.createdAtFrom === 'string' ? new Date(filters.createdAtFrom) : filters.createdAtFrom
    };
  }

  if (filters.createdAtTo) {
    filter.createdAt = {
      ...filter.createdAt,
      $lte: typeof filters.createdAtTo === 'string' ? new Date(filters.createdAtTo) : filters.createdAtTo
    };
  }

  if (filters.updatedAtFrom) {
    filter.updatedAt = {
      ...filter.updatedAt,
      $gte: typeof filters.updatedAtFrom === 'string' ? new Date(filters.updatedAtFrom) : filters.updatedAtFrom
    };
  }

  if (filters.updatedAtTo) {
    filter.updatedAt = {
      ...filter.updatedAt,
      $lte: typeof filters.updatedAtTo === 'string' ? new Date(filters.updatedAtTo) : filters.updatedAtTo
    };
  }

  return filter;
}

/**
 * Maps database IntegrationAccount to UnifiedVirtualAccount format
 */
export function mapDatabaseAccountToUnifiedVirtualAccount(
  account: IntegrationAccountAttributes
): UnifiedTypes.UnifiedVirtualAccount {
  // Extract deposit instructions from raw data if available
  const depositInstructions = account.raw?.depositInstructions
    ? {
        bankName: account.raw.depositInstructions.bankName,
        bankAddress: account.raw.depositInstructions.bankAddress,
        swiftCode: account.raw.depositInstructions.swiftCode,
        beneficiary: account.raw.depositInstructions.beneficiary,
        routing: {
          ach: account.raw.depositInstructions.ach,
          wire: account.raw.depositInstructions.wire,
          rtp: account.raw.depositInstructions.rtp
        },
        reference: account.raw.depositInstructions.reference,
        depositBy: account.raw.depositInstructions.depositBy,
        instruction: account.raw.depositInstructions.instruction
      }
    : undefined;

  // Extract payment rails from raw data
  const paymentRails = account.raw?.source?.paymentRail
    ? Array.isArray(account.raw.source.paymentRail)
      ? account.raw.source.paymentRail
      : [account.raw.source.paymentRail]
    : undefined;

  return {
    id: account._id.toString(),
    provider: account.provider as UnifiedTypes.ProviderTypeString,
    userId: account.integrationUserId.toString(),
    providerUserId: account.providerData?.userId || account.providerData?.customerId,

    // Account identifiers
    accountNumber: account.accountNumber || account.virtualAccountNumber || '',
    accountName: account.holderName || account.providerData?.accountName,
    reference: account.providerData?.reference,

    // Bank information
    bankName: account.bankName,
    bankCode: account.bankCode,
    bankAddress: account.providerData?.bankAddress,
    swiftCode: account.swiftCode,

    // Currency and payment rails
    currency: account.currency || account.raw?.source?.currency || '',
    paymentRails,

    // Account status
    status: account.status as unknown as UnifiedTypes.AccountStatus,

    // Routing information (for HiFi Bridge ACH/Wire/RTP)
    routingInformation: account.raw?.depositInstructions
      ? {
          ach: account.raw.depositInstructions.ach
            ? {
                routingNumber: account.raw.depositInstructions.ach.routingNumber,
                accountNumber: account.raw.depositInstructions.ach.accountNumber
              }
            : undefined,
          wire: account.raw.depositInstructions.wire
            ? {
                routingNumber: account.raw.depositInstructions.wire.routingNumber,
                accountNumber: account.raw.depositInstructions.wire.accountNumber
              }
            : undefined,
          rtp: account.raw.depositInstructions.rtp
            ? {
                routingNumber: account.raw.depositInstructions.rtp.routingNumber,
                accountNumber: account.raw.depositInstructions.rtp.accountNumber
              }
            : undefined
        }
      : undefined,

    // Beneficiary information (for HiFi Bridge)
    beneficiary: account.raw?.depositInstructions?.beneficiary,

    // Destination information (for crypto conversion - HiFi Bridge)
    destination: account.raw?.destination
      ? {
          chain: account.raw.destination.chain,
          currency: account.raw.destination.currency,
          walletAddress: account.raw.destination.walletAddress,
          externalWalletId: account.raw.destination.externalWalletId
        }
      : undefined,

    // Deposit instructions
    depositInstructions,

    // Micro deposits tracking (HiFi Bridge)
    microDeposits: account.raw?.microDeposits,

    // Settlement rule (HiFi Bridge)
    settlementRuleId: account.raw?.settlementRuleId,

    // Balance information
    balance: account.balance,

    // Metadata
    customerId: account.providerData?.customerId,
    isActive: account.isActive,
    isDeleted: account.isDeleted,

    // Timestamps
    createdAt: account.createdAt?.toISOString() || '',
    updatedAt: account.updatedAt?.toISOString(),

    // Raw provider response
    raw: account.raw
  };
}

/**
 * Maps a database transaction document to UnifiedVirtualAccountTransaction
 * @param transaction - IntegrationTransactionAttributes document from the database
 * @returns UnifiedVirtualAccountTransaction object
 */
export function mapDatabaseTransactionToUnifiedVirtualAccountTransaction(
  transaction: IntegrationTransactionAttributes
): UnifiedTypes.UnifiedVirtualAccountTransaction {
  return {
    id: transaction._id.toString(),
    provider: transaction.provider,
    workspaceId: transaction.workspaceId.toString(),

    // Related entities
    integrationUserId: transaction.integrationUserId?.toString(),
    integrationAccountId: transaction.integrationAccountId?.toString(),
    integrationCardId: transaction.integrationCardId?.toString(),
    virtualAccountId: transaction.virtualAccountId,

    // Provider identification
    providerTransactionId: transaction.providerTransactionId,

    // Transaction classification
    transactionType: transaction.transactionType,
    transactionCategory: transaction.transactionCategory,
    transactionMethod: transaction.transactionMethod,

    // Status
    status: transaction.status,

    // Amount details
    amount: transaction.amount,
    currency: transaction.currency,
    fee: transaction.fee,
    netAmount: transaction.netAmount,

    // Exchange/conversion details
    sourceAmount: transaction.sourceAmount,
    sourceCurrency: transaction.sourceCurrency,
    destinationAmount: transaction.destinationAmount,
    destinationCurrency: transaction.destinationCurrency,
    exchangeRate: transaction.exchangeRate,

    // Transaction parties
    sender: transaction.sender,
    recipient: transaction.recipient,

    // Transaction details
    description: transaction.description,
    reference: transaction.reference,
    externalReference: transaction.externalReference,
    narration: transaction.narration,

    // Card transaction specific fields
    cardDetails: transaction.cardDetails,

    // Payout/Beneficiary specific fields
    beneficiaryId: transaction.beneficiaryId,
    payoutDestinationId: transaction.payoutDestinationId,

    // Wallet specific fields
    walletDetails: transaction.walletDetails,

    // Location and metadata
    country: transaction.country,
    ipAddress: transaction.ipAddress,
    userAgent: transaction.userAgent,

    // Provider-specific data
    providerData: transaction.providerData,

    // Reconciliation fields are intentionally omitted to match the unified interface

    // Timestamps
    initiatedAt: transaction.initiatedAt?.toISOString(),
    completedAt: transaction.completedAt?.toISOString(),
    failedAt: transaction.failedAt?.toISOString(),
    createdAt: transaction.createdAt?.toISOString() || '',
    updatedAt: transaction.updatedAt?.toISOString(),

    // Raw provider response
    raw: transaction.raw
  };
}

/**
 * Maps a database transaction document to a general UnifiedTransaction
 * @param transaction - IntegrationTransactionAttributes document from the database
 * @returns UnifiedTransaction object
 */
export function mapDatabaseTransactionToUnified(transaction: IntegrationTransactionAttributes): UnifiedTypes.UnifiedTransaction {
  return {
    id: transaction._id.toString(),
    provider: transaction.provider,
    // workspaceId: transaction.workspaceId?.toString(),

    // Related entities
    integrationUserId: transaction.integrationUserId?.toString(),
    integrationAccountId: transaction.integrationAccountId?.toString(),
    integrationCardId: transaction.integrationCardId?.toString(),

    // Provider identification
    providerTransactionId: transaction.providerTransactionId,

    // Transaction classification
    transactionType: transaction.transactionType,
    transactionCategory: transaction.transactionCategory,
    transactionMethod: transaction.transactionMethod,

    // Status
    status: transaction.status,

    // Amount details
    amount: transaction.amount,
    currency: transaction.currency,
    fee: transaction.fee,
    netAmount: transaction.netAmount,

    // Parties
    sender: transaction.sender,
    recipient: transaction.recipient,

    // Descriptions & references
    description: transaction.description,
    reference: transaction.reference,

    // Timing
    initiatedAt: transaction.initiatedAt?.toISOString(),
    completedAt: transaction.completedAt?.toISOString(),
    createdAt: transaction.createdAt?.toISOString() || new Date().toISOString(),
    updatedAt: transaction.updatedAt?.toISOString(),

    // Provider-specific payloads
    providerData: transaction.providerData,
    raw: transaction.raw

    // Reconciliation fields are intentionally omitted to match the unified interface
  };
}

/**
 * Maps ListVirtualAccountTransactionsRequestData filters to database query filter
 */
export function buildVirtualAccountTransactionsFilter(
  workspaceId: string,
  provider: IntegrationProvider,
  filters?: UnifiedTypes.ListVirtualAccountTransactionsRequestData
): any {
  const filter: any = {
    workspaceId: new Types.ObjectId(workspaceId),
    provider
  };

  if (!filters) {
    return filter;
  }

  // Account ID filter
  if (filters.accountId) {
    filter.integrationAccountId = new Types.ObjectId(filters.accountId);
  }

  // Status filter
  if (filters.status) {
    filter.status = filters.status;
  }

  // Transaction type filter
  if (filters.transactionType) {
    filter.transactionType = filters.transactionType;
  }

  // Transaction category filter
  if (filters.transactionCategory) {
    filter.transactionCategory = filters.transactionCategory;
  }

  // Transaction method filter
  if (filters.transactionMethod) {
    filter.transactionMethod = filters.transactionMethod;
  }

  // Currency filter
  if (filters.currency) {
    filter.currency = filters.currency;
  }

  // Amount range filters
  if (filters.min_amount !== undefined || filters.max_amount !== undefined) {
    filter.amount = {};
    if (filters.min_amount !== undefined) {
      filter.amount.$gte = filters.min_amount;
    }
    if (filters.max_amount !== undefined) {
      filter.amount.$lte = filters.max_amount;
    }
  }

  // Reference filters
  if (filters.reference) {
    filter.reference = filters.reference;
  }

  if (filters.external_reference) {
    filter.externalReference = filters.external_reference;
  }

  if (filters.provider_transaction_id) {
    filter.providerTransactionId = filters.provider_transaction_id;
  }

  // Date range filters - created_at
  if (filters.created_at_from || filters.created_at_to || filters.from || filters.to) {
    filter.createdAt = {};
    const fromDate = filters.created_at_from || filters.from;
    const toDate = filters.created_at_to || filters.to;

    if (fromDate) {
      filter.createdAt.$gte = new Date(fromDate);
    }
    if (toDate) {
      filter.createdAt.$lte = new Date(toDate);
    }
  }

  // Date range filters - completed_at
  if (filters.completed_at_from || filters.completed_at_to) {
    filter.completedAt = {};
    if (filters.completed_at_from) {
      filter.completedAt.$gte = new Date(filters.completed_at_from);
    }
    if (filters.completed_at_to) {
      filter.completedAt.$lte = new Date(filters.completed_at_to);
    }
  }

  return filter;
}

/**
 * Builds a filter object for querying cards from the database
 */
export function buildCardFilter(
  workspaceId: string,
  provider: IntegrationProvider,
  filters?: UnifiedTypes.ListCardsRequestData
): any {
  const filter: any = {
    workspaceId: new Types.ObjectId(workspaceId),
    provider,
    isDeleted: false
  };

  if (!filters) {
    return filter;
  }

  const f: any = filters;

  // User filters
  if (f.userId) {
    filter.integrationUserId = new Types.ObjectId(f.userId);
  }

  if (f.integrationUserId) {
    filter.integrationUserId = new Types.ObjectId(f.integrationUserId);
  }

  // Card ID filter
  if (f.cardId) {
    filter._id = new Types.ObjectId(f.cardId);
  }

  // Card type filter
  if (f.cardType) {
    filter.cardType = f.cardType;
  }

  // Card brand filter
  if (f.cardBrand) {
    filter.brand = f.cardBrand;
  }

  // Status filter
  if (f.status) {
    // Handle special statuses
    if (f.status === 'deleted') {
      filter.isDeleted = true;
    } else if (f.status === 'frozen') {
      filter.isFrozen = true;
    } else if (f.status === 'terminated') {
      filter.isTerminated = true;
    } else {
      filter.status = f.status;
    }
  }

  // Currency filter
  if (f.currency) {
    filter.currency = f.currency.toUpperCase();
  }

  // Last 4 digits filter
  if (f.last4) {
    filter.last4Digits = f.last4;
  }

  // Holder filters
  if (f.holderId) {
    filter['providerData.holderId'] = f.holderId;
  }

  if (f.holderType) {
    filter['providerData.holderType'] = f.holderType;
  }

  // Boolean status filters
  if (f.isActive !== undefined) {
    filter.isActive = f.isActive;
  }

  if (f.isDeleted !== undefined) {
    filter.isDeleted = f.isDeleted;
  }

  if (f.isFrozen !== undefined) {
    filter.isFrozen = f.isFrozen;
  }

  if (f.isTerminated !== undefined) {
    filter.isTerminated = f.isTerminated;
  }

  if (f.isPrimary !== undefined) {
    filter.isPrimary = f.isPrimary;
  }

  // Date range filters - createdAt
  if (f.createdBefore || f.createdAfter || f.createdAtFrom || f.createdAtTo) {
    filter.createdAt = {};

    if (f.createdBefore) {
      filter.createdAt.$lte = new Date(f.createdBefore);
    }
    if (f.createdAfter) {
      filter.createdAt.$gte = new Date(f.createdAfter);
    }
    if (f.createdAtFrom) {
      filter.createdAt.$gte = new Date(f.createdAtFrom);
    }
    if (f.createdAtTo) {
      filter.createdAt.$lte = new Date(f.createdAtTo);
    }
  }

  // Date range filters - updatedAt
  if (f.updatedAtFrom || f.updatedAtTo) {
    filter.updatedAt = {};
    if (f.updatedAtFrom) {
      filter.updatedAt.$gte = new Date(f.updatedAtFrom);
    }
    if (f.updatedAtTo) {
      filter.updatedAt.$lte = new Date(f.updatedAtTo);
    }
  }

  // Date range filters - activatedAt
  if (f.activatedAtFrom || f.activatedAtTo) {
    filter.activatedAt = {};
    if (f.activatedAtFrom) {
      filter.activatedAt.$gte = new Date(f.activatedAtFrom);
    }
    if (f.activatedAtTo) {
      filter.activatedAt.$lte = new Date(f.activatedAtTo);
    }
  }

  return filter;
}

/**
 * Maps database IntegrationCard to UnifiedCard format
 */
export function mapDatabaseCardToUnified(card: any): UnifiedTypes.UnifiedCard {
  // Determine status based on various fields
  let status: any = card.status || 'active';
  if (card.isDeleted) {
    status = 'deleted';
  } else if (card.isTerminated) {
    status = 'terminated';
  } else if (card.isFrozen) {
    status = 'frozen';
  }

  return {
    id: card._id.toString(),
    userId: card.integrationUserId.toString(),
    provider: card.provider,
    providerId: card.providerCardId,

    // Holder Information
    holderType: card.providerData?.holderType,
    cardholderName: card.holderName,
    customerEmail: card.providerData?.customerEmail,

    // Card Details
    cardNumber: card.cardNumber,
    cardNumberMasked: card.providerData?.numberMasked || card.cardNumber,
    last4: card.last4Digits,
    cardBrand: card.brand || '',
    cardType: card.cardType,
    label: card.labelName || card.providerData?.label,

    // Financial Information
    balance: card.balance?.current || card.balance?.available || 0,
    currency: card.currency || card.balance?.currency || '',

    // Security Details
    expMonth: card.expiryMonth ? parseInt(card.expiryMonth) : undefined,
    expYear: card.expiryYear ? parseInt(card.expiryYear) : undefined,
    expiry: card.expiryMonth && card.expiryYear ? `${card.expiryMonth}/${card.expiryYear}` : card.providerData?.expiry,
    cvv: card.cvv,
    pin: card.providerData?.pin,

    // Billing Information
    billingAddress: card.billingAddress
      ? {
          street: card.billingAddress.line1,
          city: card.billingAddress.city,
          state: card.billingAddress.state,
          country: card.billingAddress.country,
          countryCode: card.billingAddress.countryCode,
          zipCode: card.billingAddress.zipCode || card.billingAddress.postalCode,
          postalCode: card.billingAddress.postalCode
        }
      : undefined,

    // Status and Metadata
    status,
    reference: card.providerData?.reference,
    createdStatus: card.providerData?.createdStatus,

    // Timestamps
    createdAt: card.createdAt?.toISOString() || card.providerData?.createdAt || new Date().toISOString(),
    updatedAt: card.updatedAt?.toISOString() || card.providerData?.updatedAt
  };
}

// ==================== PAYOUT MAPPERS ====================

/**
 * Map database payout destination to unified
 */
export function mapDatabasePayoutDestinationToUnified(
  destination: IntegrationPayoutDestinationAttributes
): UnifiedTypes.UnifiedPayoutDestination {
  return {
    id: destination._id.toString(),
    provider: destination.provider,
    workspaceId: destination.workspaceId.toString(),
    ...(destination.integrationUserId && { userId: destination.integrationUserId.toString() }),
    accountId: destination.sourceAccountId?.toString(),
    label: destination.label || '',
    type: destination.destinationType as unknown as UnifiedTypes.PayoutDestinationType,
    beneficiaryName: destination.beneficiaryName,
    beneficiaryEmail: destination.beneficiaryEmail,
    beneficiaryPhone: destination.beneficiaryPhone,
    beneficiaryType: destination.beneficiaryType,

    bankName: destination.bankName,
    bankCode: destination.bankCode,
    accountNumber: destination.accountNumber,
    accountName: destination.accountName,
    ...(destination.providerData?.network && { network: destination.providerData?.network }),
    routingNumber: destination.routingNumber,
    swiftCode: destination.swiftCode,
    iban: destination.iban,
    walletAddress: destination.walletAddress,
    walletType: destination.walletType,
    chain: destination.chain,

    country: destination.country,
    currency: destination.currency,

    status: destination.status,
    verificationStatus: destination.verificationStatus,
    isVerified: destination.isVerified,
    isActive: destination.isActive,
    isDeleted: destination.isDeleted,
    isPrimary: destination.isPrimary,

    reference: destination.reference,
    notes: destination.notes,
    lastUsedAt: destination.lastUsedAt?.toISOString(),

    raw: destination.raw,
    createdAt: destination.createdAt?.toISOString() || new Date().toISOString(),
    updatedAt: destination.updatedAt?.toISOString() || new Date().toISOString()
  };
}

/**
 * Map database transaction to unified payout (for payout transactions)
 */
export function mapDatabaseTransactionToUnifiedPayout(transaction: IntegrationTransactionAttributes): UnifiedTypes.UnifiedPayout {
  return {
    id: transaction.providerTransactionId,
    provider: transaction.provider,
    workspaceId: transaction.workspaceId.toString(),
    integrationUserId: transaction.integrationUserId?.toString(),

    destinationId: transaction.payoutDestinationId,
    type: transaction.transactionMethod,

    amount: transaction.amount,
    currency: transaction.currency,
    sourceAmount: transaction.sourceAmount,
    sourceCurrency: transaction.sourceCurrency,
    destinationAmount: transaction.destinationAmount,
    destinationCurrency: transaction.destinationCurrency,

    fee: transaction.fee,
    status: mapIntegrationTransactionStatusToPayoutStatus(transaction.status),

    reference: transaction.reference,
    description: transaction.description,

    exchangeRate: transaction.exchangeRate,

    transactionId: transaction._id.toString(),

    raw: transaction.raw,
    createdAt: transaction.createdAt?.toISOString() || new Date().toISOString(),
    updatedAt: transaction.updatedAt?.toISOString() || new Date().toISOString(),
    initiatedAt: transaction.initiatedAt?.toISOString(),
    completedAt: transaction.completedAt?.toISOString(),
    failedAt: transaction.failedAt?.toISOString()
  };
}

function mapIntegrationTransactionStatusToPayoutStatus(status: string): UnifiedTypes.PayoutStatus {
  const statusMap: Record<string, UnifiedTypes.PayoutStatus> = {
    pending: UnifiedTypes.PayoutStatus.Pending,
    processing: UnifiedTypes.PayoutStatus.Processing,
    completed: UnifiedTypes.PayoutStatus.Completed,
    success: UnifiedTypes.PayoutStatus.Completed,
    failed: UnifiedTypes.PayoutStatus.Failed,
    cancelled: UnifiedTypes.PayoutStatus.Cancelled
  };

  return statusMap[status.toLowerCase()] || UnifiedTypes.PayoutStatus.Pending;
}

/**
 * Build payout destination filter for database queries
 */
export function buildPayoutDestinationFilter(
  workspaceId: string,
  provider: IntegrationProvider,
  filters?: {
    userId?: string;
    type?: string;
    status?: string;
    country?: string;
    currency?: string;
    isActive?: boolean;
  }
): any {
  const filter: any = {
    workspaceId: new Types.ObjectId(workspaceId),
    provider,
    isDeleted: false
  };

  if (filters) {
    if (filters.userId) {
      filter.integrationUserId = new Types.ObjectId(filters.userId);
    }
    if (filters.type) {
      filter.destinationType = filters.type;
    }
    if (filters.status) {
      filter.status = filters.status;
    }
    if (filters.country) {
      filter.country = filters.country;
    }
    if (filters.currency) {
      filter.currency = filters.currency;
    }
    if (filters.isActive !== undefined) {
      filter.isActive = filters.isActive;
    }
  }

  return filter;
}
/**
 * Map database beneficiary/payout destination to unified beneficiary
 */
export function mapDatabaseBeneficiaryToUnified(
  beneficiary: IntegrationPayoutDestinationAttributes
): UnifiedTypes.UnifiedBeneficiary {
  return {
    id: beneficiary._id.toString(),
    provider: beneficiary.provider,

    // Beneficiary details
    name: beneficiary.beneficiaryName || beneficiary.accountName,
    email: beneficiary.beneficiaryEmail,
    type: beneficiary.beneficiaryType as 'individual' | 'business',

    // Bank account details
    accountNumber: beneficiary.accountNumber,
    accountName: beneficiary.accountName,
    bankName: beneficiary.bankName,
    bankCode: beneficiary.bankCode,

    // Wallet details (if applicable)

    // Location and currency
    country: beneficiary.country,
    currency: beneficiary.currency,

    // Status
    status: beneficiary.status,
    // Metadata
    reference: beneficiary.reference,

    // Timestamps
    createdAt: beneficiary.createdAt?.toISOString() || new Date().toISOString(),
    updatedAt: beneficiary.updatedAt?.toISOString() || new Date().toISOString(),

    // Raw provider data
    raw: beneficiary.raw
  };
}

/**
 * Alias exports for backwards compatibility
 */
export const PayoutDestinationToUnified = mapDatabasePayoutDestinationToUnified;
export const BeneficiaryToUnified = mapDatabaseBeneficiaryToUnified;
/**
 * Build payout filter for database queries
 */
export function buildPayoutFilter(
  workspaceId: string,
  provider: IntegrationProvider,
  data?: UnifiedTypes.ListPayoutsRequestData
): any {
  const filter: any = {
    workspaceId: new Types.ObjectId(workspaceId),
    provider,
    category: IntegrationTransactionCategory.Payout,
    isDeleted: false
  };

  if (data) {
    if (data.userId) {
      filter.integrationUserId = new Types.ObjectId(data.userId);
    }
    if (data.status) {
      filter.status = data.status;
    }
    if (data.destinationId) {
      filter.payoutDestinationId = data.destinationId;
    }
    if (data.type) {
      filter.method = data.type;
    }

    // Date filters
    if (data.from || data.createdAfter) {
      filter.createdAt = filter.createdAt || {};
      filter.createdAt.$gte = new Date(data.from || data.createdAfter!);
    }
    if (data.to || data.createdBefore) {
      filter.createdAt = filter.createdAt || {};
      filter.createdAt.$lte = new Date(data.to || data.createdBefore!);
    }
  }

  return filter;
}
