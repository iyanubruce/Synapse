import * as UnifiedTypes from '../../interfaces/unified';
import type * as BrailInterfaces from '../../interfaces/brails';
import {
  IntegrationProvider,
  IntegrationKycStatus,
  IntegrationUserType,
  IntegrationTransactionType,
  IntegrationTransactionCategory,
  IntegrationTransactionMethod,
  IntegrationTransactionStatus,
  IntegrationPayoutDestinationType,
  IntegrationPayoutDestinationStatus
} from '../../constants/integrations';
import { Types } from 'mongoose';
import { IntegrationUserAttributes } from '../../database/models/integrations/user';
import { IntegrationAccountAttributes } from '../../database/models/integrations/account';
import { IntegrationCardAttributes } from '../../database/models/integrations/card';
import { IntegrationTransactionAttributes } from '../../database/models/integrations/transaction';
import { IntegrationPayoutDestinationAttributes } from '../../database/models/integrations/payout-destination';
import { BadRequestError, MissingInputError } from '../../errors';
/**
 * Maps unified CreateIndividualInput to Brails customer creation format
 */
export function mapToBrailIndividualUser(
  data: UnifiedTypes.CreateIndividualUserInput
): BrailInterfaces.CreateCustomerRequestData {
  // Validate required fields
  const errors: string[] = [];

  if (!data.phone) {
    errors.push('phone is required');
  }

  if (!data.countryCode) {
    errors.push('countryCode is required for Brails users');
  }

  if (errors.length > 0) {
    throw new MissingInputError(`Brails individual user validation failed:\n- ${errors.join('\n- ')}`);
  }

  return {
    firstName: data.firstName,
    lastName: data.lastName,
    email: data.email,
    phone: data.phone!,
    countryCode: data.countryCode!
  };
}

/**
 * Maps Brails customer response to unified CreateUserResponse format
 */
export function mapBrailIndividualToUnifiedResponse(
  response: BrailInterfaces.CreateCustomerResponseData,
  data: IntegrationUserAttributes
): UnifiedTypes.CreateUserResponse {
  return {
    id: data._id.toString(),
    provider: 'brails',
    type: 'individual',
    firstName: response.data.firstName,
    lastName: response.data.lastName,
    email: response.data.email,
    phone: response.data.phone,
    countryCode: response.data.countryCode,
    blacklist: response.data.blacklist,
    status: 'active',
    createdAt: response.data.createdAt,
    updatedAt: response.data.updatedAt,
    raw: response.data
  };
}

/**
 * Maps unified CreateBusinessInput to Brails customer creation format
 * Note: Brails uses the same customer endpoint for both individual and business
 */
export function mapToBrailBusinessUser(data: UnifiedTypes.CreateBusinessUserInput): BrailInterfaces.CreateCustomerRequestData {
  // Validate required fields
  const errors: string[] = [];

  if (!data.phone) {
    errors.push('Phone number is required');
  }

  if (!data.countryCode) {
    errors.push('Country code is required for Brails users');
  }

  if (errors.length > 0) {
    throw new Error(`Brails business user validation failed:\n- ${errors.join('\n- ')}`);
  }

  // Brails doesn't have separate business endpoint, so we use business name as firstName
  return {
    firstName: data.businessName,
    lastName: data.businessName, // Use business name for both fields
    email: data.email,
    phone: data.phone!,
    countryCode: data.countryCode!
  };
}

/**
 * Maps Brails customer response to unified CreateBusinessResponse format
 */
export function mapBrailBusinessToUnifiedResponse(
  response: BrailInterfaces.CreateCustomerResponseData
): UnifiedTypes.CreateBusinessResponse {
  return {
    id: response.data.id,
    provider: 'brails',
    type: 'business',
    businessName: response.data.firstName, // Stored in firstName field
    email: response.data.email,
    phone: response.data.phone,
    countryCode: response.data.countryCode,
    blacklist: response.data.blacklist,
    status: 'active',
    createdAt: response.data.createdAt,
    updatedAt: response.data.updatedAt,
    raw: response
  };
}
export function mapBrailToDatabaseUser(
  workspaceId: Types.ObjectId,
  requestData: BrailInterfaces.CreateCustomerRequestData,
  response: BrailInterfaces.CreateCustomerResponseData,
  userType: 'individual' | 'business'
): Partial<IntegrationUserAttributes> {
  const baseData: Partial<IntegrationUserAttributes> = {
    workspaceId: workspaceId,
    provider: IntegrationProvider.Brails,
    providerUserId: response.data.id,
    userType: userType as IntegrationUserType,
    email: response.data.email,
    phone: response.data.phone,
    country: response.data.countryCode,
    isActive: true,
    isDeleted: false,
    createdAt: new Date(response.data.createdAt),
    updatedAt: new Date(response.data.updatedAt),
    raw: response.data
  };

  if (userType === 'individual') {
    return {
      ...baseData,
      firstName: response.data.firstName,
      lastName: response.data.lastName
    };
  } else {
    // For business users, firstName contains the business name
    return {
      ...baseData,
      businessName: response.data.firstName
    };
  }
}

export function mapBrailsGetCustomerToDatabaseUser(
  workspaceId: string,
  response: BrailInterfaces.GetCustomerResponseData
): Partial<IntegrationUserAttributes> {
  const baseData: Partial<IntegrationUserAttributes> = {
    workspaceId: new Types.ObjectId(workspaceId),
    firstName: response.data.firstName || '',
    lastName: response.data.lastName || '',
    provider: IntegrationProvider.Brails,
    providerUserId: response.data.id,
    userType: 'individual' as IntegrationUserType,
    email: response.data.email,
    phone: response.data.phone || '',
    country: response.data.countryCode || '',
    isActive: true,
    isDeleted: false,
    createdAt: new Date(response.data.createdAt),
    updatedAt: new Date(response.data.updatedAt),
    raw: response.data
  };
  return baseData;
}
/**
 * Maps unified user update data to Brails customer update format
 */
export function mapToBrailUserUpdate(data: Partial<UnifiedTypes.UnifiedUser>): BrailInterfaces.UpdatePersonRequestData {
  const updateData: BrailInterfaces.UpdatePersonRequestData = {};

  if (data.firstName !== undefined) {
    updateData.firstName = data.firstName;
  }

  if (data.lastName !== undefined) {
    updateData.lastName = data.lastName;
  }

  if (data.email !== undefined) {
    updateData.email = data.email;
  }

  if (data.phone !== undefined) {
    updateData.phone = data.phone;
  }

  if (data.countryCode !== undefined) {
    updateData.countryCode = data.countryCode;
  }

  return updateData;
}

/**
 * Maps Brails update customer response to unified individual format
 */
export function mapBrailUpdateToUnifiedResponse(response: BrailInterfaces.updateCustomerResponseData): UnifiedTypes.UnifiedUser {
  return {
    id: response.data.id,
    provider: IntegrationProvider.Brails,
    type: 'individual',
    firstName: response.data.firstName,
    lastName: response.data.lastName,
    email: response.data.email,
    phone: response.data.phone,
    countryCode: response.data.countryCode,
    blacklist: response.data.blacklist,
    status: 'active',
    createdAt: response.data.createdAt,
    updatedAt: response.data.updatedAt,
    raw: response
  };
}

/**
 * Maps Brails update customer response to unified business format
 */
export function mapBrailUpdateBusinessToUnifiedResponse(
  response: BrailInterfaces.updateCustomerResponseData
): UnifiedTypes.UnifiedUser {
  return {
    id: response.data.id,
    provider: IntegrationProvider.Brails,
    type: 'business',
    businessName: response.data.firstName, // Business name stored in firstName
    email: response.data.email,
    phone: response.data.phone,
    countryCode: response.data.countryCode,
    blacklist: response.data.blacklist,
    status: 'active',
    createdAt: response.data.createdAt,
    updatedAt: response.data.updatedAt,
    raw: response
  };
}

/**
 * Extracts KYC data from Brails user response for creating/updating KYC table entries
 */
export function extractBrailKycData(
  response: BrailInterfaces.CreateCustomerResponseData | BrailInterfaces.updateCustomerResponseData,
  workspaceId: Types.ObjectId,
  userId: Types.ObjectId
): {
  workspaceId: Types.ObjectId;
  userId: Types.ObjectId;
  provider: IntegrationProvider;
  providerUserId: string;
  kycStatus: IntegrationKycStatus;
  lastUpdated: Date;
  raw: any;
} | null {
  // Brails doesn't return KYC status in user creation/update responses
  // Brails focuses on payments/transactions, not KYC verification
  // Return null to indicate no KYC data available from this response
  return null;
}

/**
 * Maps unified CreateVirtualAccountInput to Brails CreateVirtualAccountRequestData format
 */
export function mapToBrailVirtualAccount(
  data: UnifiedTypes.CreateVirtualAccountInput
): BrailInterfaces.CreateVirtualAccountRequestData {
  // Validate required fields for Brails virtual account
  const errors: string[] = [];

  if (!data.firstName) {
    errors.push('firstName is required for Brails virtual account');
  }

  if (!data.lastName) {
    errors.push('lastName is required for Brails virtual account');
  }

  if (!data.bvn) {
    errors.push('bvn (Bank Verification Number) is required for Brails virtual account');
  }

  if (!data.customerEmail) {
    errors.push('customerEmail is required for Brails virtual account');
  }

  if (!data.reference) {
    errors.push('reference is required for Brails virtual account');
  }

  if (!data.bank) {
    errors.push('bank is required for Brails virtual account');
  }

  if (!data.phoneNumber) {
    errors.push('phoneNumber is required for Brails virtual account');
  }

  if (errors.length > 0) {
    throw new BadRequestError(`Brails virtual account validation failed:\n- ${errors.join('\n- ')}`);
  }

  return {
    firstName: data.firstName!,
    lastName: data.lastName!,
    bvn: data.bvn!,
    dateOfBirth: data.dateOfBirth,
    customerEmail: data.customerEmail!,
    reference: data.reference!,
    bank: data.bank!,
    phoneNumber: data.phoneNumber!
  };
}

/**
 * Maps Brails VirtualAccount to database IntegrationAccount format
 */
export function mapBrailToDatabaseVirtualAccount(
  response: BrailInterfaces.CreateVirtualAccountResponseData,
  workspaceId: Types.ObjectId,
  integrationUserId: Types.ObjectId
): Partial<IntegrationAccountAttributes> {
  const account = response.data;

  return {
    workspaceId,
    integrationUserId,
    provider: IntegrationProvider.Brails,
    providerAccountId: account.id,
    accountType: 'virtual' as any,

    // Virtual account details
    virtualAccountNumber: account.accountNumber,
    accountNumber: account.accountNumber,
    holderName: account.accountName,
    bankName: account.bankName,

    // Bank information
    bankCode: account.bank,

    // Currency and location
    currency: account.currency?.toUpperCase(),

    // Status mapping
    status: account.status === 'active' ? ('active' as any) : ('inactive' as any),
    isActive: account.status === 'active',
    isVerified: account.status === 'active',

    // Provider metadata
    providerData: {
      customerId: account.customerId,
      reference: account.reference,
      bank: account.bank,
      bankName: account.bankName,
      createdAt: account.createdAt,
      updatedAt: account.updatedAt
    },

    // Raw data
    raw: response.data,
    isDeleted: false,
    isPrimary: false
  };
}

/**
 * Maps CreateCardInput to Brails's CreateCardRequestData
 */
export function mapToBrailCard(data: UnifiedTypes.CreateCardInput): BrailInterfaces.CreateCardRequestData {
  // Validate required fields for Brails
  if (!data.customerEmail) {
    throw new Error('customerEmail is required for Brails card creation');
  }
  if (!data.firstName) {
    throw new Error('firstName is required for Brails card creation');
  }
  if (!data.lastName) {
    throw new Error('lastName is required for Brails card creation');
  }
  if (!data.cardBrand) {
    throw new Error('cardBrand is required for Brails card creation');
  }
  if (!data.cardType) {
    throw new Error('cardType is required for Brails card creation');
  }
  if (data.amount === undefined) {
    throw new Error('amount is required for Brails card creation');
  }
  if (!data.reference) {
    throw new Error('reference is required for Brails card creation');
  }

  return {
    customerEmail: data.customerEmail,
    firstName: data.firstName,
    lastName: data.lastName,
    cardBrand: data.cardBrand,
    cardType: data.cardType,
    amount: data.amount,
    reference: data.reference
  };
}

/**
 * Maps Brails's CardDetails to database IntegrationCard format
 */
export function mapBrailToDatabaseCard(
  card: BrailInterfaces.CreateCardResponseData,
  workspaceId: Types.ObjectId,
  integrationUserId: Types.ObjectId,
  initialAmount?: number
): Partial<IntegrationCardAttributes> {
  const data = card.data;
  return {
    workspaceId,
    integrationUserId,
    provider: IntegrationProvider.Brails as any,
    providerCardId: data.id,
    cardType: data.cardType as any,
    status: data.createdStatus === 'success' ? ('active' as any) : ('pending' as any),
    // Provider-specific data
    providerData: {
      cardUserId: data.cardUserId,
      cardBrand: data.cardBrand,
      refrence: data.reference,
      createdAt: data.createdAt,
      updatedAt: data.updatedAt,
      initialAmount
    },

    // Raw data
    raw: data,
    isDeleted: false,
    isActive: data.createdStatus === 'active',
    isPrimary: false
  };
}

/**
 * Maps Unified FundCardInput into Brails TopUpCardInputData
 */
export function mapToBrailTopUp(data: UnifiedTypes.FundCardInput, providerCardId?: string): BrailInterfaces.TopUpCardInputData {
  const cardId = providerCardId || (data as any).providerCardId;
  if (!cardId) {
    throw new Error('provider card id is required to top up a Brails card');
  }

  if (data.amount === undefined || data.amount === null) {
    throw new Error('amount is required to top up a Brails card');
  }

  return {
    amount: data.amount,
    cardId,
    reference: data.reference || data.idempotencyKey || `${Date.now()}`
  };
}

// ...existing code...
export function mapToBrailFundCard(
  data: UnifiedTypes.FundCardInput,
  providerCardId: string
): BrailInterfaces.TopUpCardInputData | any {
  // Brails top-up payload expects the provider card identifier and amount.
  // Include optional fields when provided (reference, idempotency key, currency, metadata).
  const payload: any = {
    cardId: providerCardId,
    amount: data.amount
  };

  if (data.currency) payload.currency = data.currency;
  if (data.reference) payload.reference = data.reference;
  if (data.idempotencyKey) payload.idempotency_key = data.idempotencyKey;
  if (data.metadata) payload.metadata = data.metadata;

  return payload;
}

/**
 * Maps Unified WithdrawFromCardInput into Brails WithdrawFromCardRequestData
 */
export function mapToBrailWithdrawFromCard(
  data: UnifiedTypes.WithdrawFromCardInput,
  providerCardId: string
): BrailInterfaces.WithdrawFromCardRequestData | any {
  const cardId = providerCardId || (data as any).providerCardId;
  if (!cardId) {
    throw new Error('provider card id is required to withdraw from a Brails card');
  }

  if (data.amount === undefined || data.amount === null) {
    throw new Error('amount is required to withdraw from a Brails card');
  }

  return {
    amount: data.amount,
    cardId,
    reference: data.reference || data.idempotencyKey || `${Date.now()}`
  };
}

/**
 * Maps Brails fund/topup card response to card update payload
 */
export function mapBrailFundResponseToCardUpdate(
  responseData: BrailInterfaces.CardDetails,
  existingCard: IntegrationCardAttributes
): Partial<IntegrationCardAttributes> {
  const newBalance = responseData.balance;
  const currency = existingCard.currency;

  const payload: Partial<IntegrationCardAttributes> = {
    balance: {
      current: newBalance,
      available: newBalance,
      currency
    },
    ...(responseData.billingAddress ? { billingAddress: responseData.billingAddress } : {}),
    providerData: {
      ...(existingCard.providerData || {}),
      lastFundResponse: responseData
    },
    raw: responseData
  };

  return payload;
}

/**
 * Maps Brails fund/topup card response to transaction payload
 */
export function mapBrailFundResponseToTransactionPayload(
  responseData: BrailInterfaces.TopUpCardTransactionData,
  existingCard: IntegrationCardAttributes,
  input: UnifiedTypes.FundCardInput
): Partial<IntegrationTransactionAttributes> {
  const createdAt = responseData.createdAt;
  const status = responseData.status || 'completed';
  const amount = responseData.amount || input.amount;
  const currency = responseData.currency || existingCard.currency || 'USD';
  const reference = responseData.reference || input.reference || input.idempotencyKey;

  const payload: Partial<IntegrationTransactionAttributes> = {
    workspaceId: existingCard.workspaceId,
    integrationUserId: existingCard.integrationUserId,
    integrationCardId: existingCard._id,
    provider: IntegrationProvider.Brails,
    providerTransactionId: responseData.id,
    transactionType: IntegrationTransactionType.Credit,
    transactionCategory: IntegrationTransactionCategory.Topup,
    transactionMethod: IntegrationTransactionMethod.Card,
    status: status as import('../../constants/integrations').IntegrationTransactionStatus,
    amount,
    currency,
    reference,
    providerData: responseData,
    raw: responseData,
    initiatedAt: createdAt ? new Date(createdAt) : undefined,
    completedAt: createdAt ? new Date(createdAt) : undefined
  };

  return payload;
}

/**
 * Maps Brails withdraw response to card update payload
 */
export function mapBrailWithdrawResponseToCardUpdate(
  responseData: BrailInterfaces.CardTransaction,
  existingCard: IntegrationCardAttributes
): Partial<IntegrationCardAttributes> {
  // Calculate new balance after withdrawal
  const currentBalance = existingCard.balance?.current || 0;
  const withdrawAmount = typeof responseData.amount === 'string' ? parseFloat(responseData.amount) : responseData.amount || 0;
  const newBalance = Math.max(0, currentBalance - withdrawAmount); // Ensure non-negative balance
  const currency = responseData.currency || existingCard.currency || 'USD';

  const payload: Partial<IntegrationCardAttributes> = {
    balance: {
      current: newBalance,
      available: newBalance,
      currency
    },
    providerData: {
      ...(existingCard.providerData || {}),
      lastWithdrawResponse: responseData
    },
    raw: responseData
  };

  return payload;
}

/**
 * Maps Brails withdraw response to transaction payload
 */
export function mapBrailWithdrawResponseToTransactionPayload(
  responseData: BrailInterfaces.CardTransaction,
  existingCard: IntegrationCardAttributes,
  input: UnifiedTypes.WithdrawFromCardInput
): Partial<IntegrationTransactionAttributes> {
  const createdAt = responseData.createdAt;
  const status = responseData.status || 'completed';
  const amount = parseFloat(responseData.amount) || input.amount;
  const currency = responseData.currency || existingCard.currency || 'USD';
  const reference = responseData.reference || input.reference || input.idempotencyKey;

  const payload: Partial<IntegrationTransactionAttributes> = {
    workspaceId: existingCard.workspaceId,
    integrationUserId: existingCard.integrationUserId,
    integrationCardId: existingCard._id,
    provider: IntegrationProvider.Brails,
    providerTransactionId: responseData.id,
    transactionType: IntegrationTransactionType.Debit,
    transactionCategory: IntegrationTransactionCategory.Withdrawal,
    transactionMethod: IntegrationTransactionMethod.Card,
    status: status as IntegrationTransactionStatus,
    amount,
    currency,
    reference,
    providerData: responseData,
    raw: responseData,
    initiatedAt: createdAt ? new Date(createdAt) : undefined,
    completedAt: createdAt ? new Date(createdAt) : undefined
  };

  return payload;
}
// ...existing code...

// ==================== TRANSACTION MAPPERS ====================

export function mapBrailCardTransactionToUnified(transaction: BrailInterfaces.CardTransaction): UnifiedTypes.UnifiedTransaction {
  return {
    id: transaction.id,
    provider: 'brails' as UnifiedTypes.ProviderTypeString,
    providerTransactionId: transaction.id,
    reference: transaction.reference,
    transactionType: transaction.type as any,
    transactionCategory: transaction.method as any,
    status: transaction.status as any,
    amount: parseFloat(transaction.amount),
    currency: transaction.currency,
    description: transaction.narrative || undefined,
    providerData: {
      cardId: transaction.cardId,
      cardDetails: {
        cardId: transaction.cardId
      }
    },
    createdAt: transaction.createdAt,
    updatedAt: transaction.updatedAt,
    raw: transaction as unknown as Record<string, unknown>
  };
}

export function mapBrailCardTransactionToDatabase(
  transaction: BrailInterfaces.CardTransaction,
  workspaceId: Types.ObjectId,
  integrationCardId?: string
): Partial<IntegrationTransactionAttributes> {
  return {
    workspaceId,
    integrationCardId: integrationCardId ? new Types.ObjectId(integrationCardId) : undefined,
    provider: IntegrationProvider.Brails,
    providerTransactionId: transaction.id,
    transactionType: transaction.type as any,
    transactionCategory: transaction.method as any,
    status: transaction.status as any,
    amount: parseFloat(transaction.amount),
    currency: transaction.currency,
    reference: transaction.reference,
    narration: transaction.narrative || undefined,
    cardDetails: {
      cardId: transaction.cardId
    },
    providerData: {
      centAmount: transaction.centAmount,
      createdAt: transaction.createdAt,
      updatedAt: transaction.updatedAt
    },
    raw: transaction as unknown as Record<string, unknown>,
    createdAt: new Date(transaction.createdAt),
    updatedAt: new Date(transaction.updatedAt)
  };
}

export function mapBrailTransactionToUnified(transaction: any): UnifiedTypes.UnifiedTransaction {
  return {
    id: transaction.id,
    provider: 'brails' as UnifiedTypes.ProviderTypeString,
    providerTransactionId: transaction.id,
    reference: transaction.reference,
    transactionType: transaction.type as any,
    transactionCategory: transaction.method as any,
    status: transaction.status as any,
    amount: transaction.amount,
    currency: transaction.currency,
    description: transaction.narrative || undefined,
    createdAt: transaction.createdAt,
    updatedAt: transaction.updatedAt,
    raw: transaction as unknown as Record<string, unknown>
  };
}

export function mapBrailTransactionToDatabase(
  transaction: any,
  workspaceId: Types.ObjectId
): Partial<IntegrationTransactionAttributes> {
  return {
    workspaceId,
    provider: IntegrationProvider.Brails,
    providerTransactionId: transaction.id,
    transactionType: transaction.type as any,
    transactionCategory: transaction.method as any,
    status: transaction.status as any,
    amount: transaction.amount,
    currency: transaction.currency,
    reference: transaction.reference,
    narration: transaction.narrative || undefined,
    providerData: {
      createdAt: transaction.createdAt,
      updatedAt: transaction.updatedAt
    },
    raw: transaction as unknown as Record<string, unknown>,
    createdAt: new Date(transaction.createdAt),
    updatedAt: new Date(transaction.updatedAt)
  };
}

export function mapDatabaseTransactionToUnified(transaction: IntegrationTransactionAttributes): UnifiedTypes.UnifiedTransaction {
  return {
    id: transaction._id.toString(),
    provider: 'brails' as UnifiedTypes.ProviderTypeString,
    providerTransactionId: transaction.providerTransactionId,
    reference: transaction.reference,
    transactionType: transaction.transactionType as any,
    transactionCategory: transaction.transactionCategory as any,
    transactionMethod: transaction.transactionMethod as any,
    status: transaction.status as any,
    amount: transaction.amount,
    currency: transaction.currency,
    fee: transaction.fee,
    netAmount: transaction.netAmount,
    sender: transaction.sender,
    recipient: transaction.recipient,
    description: transaction.description,
    providerData: {
      ...(transaction.providerData || {}),
      cardDetails: transaction.cardDetails,
      narration: transaction.narration
    },
    createdAt: transaction.createdAt?.toISOString() || '',
    updatedAt: transaction.updatedAt?.toISOString(),
    completedAt: transaction.completedAt?.toISOString(),
    raw: transaction.raw
  };
}

// ==================== SWAP MAPPERS ====================

export function mapBrailSwapToUnified(
  response: BrailInterfaces.InitializeSwapResponseData | BrailInterfaces.FinalizeSwapResponseData
): UnifiedTypes.UnifiedSwap {
  // Check if this is initialize or finalize response by checking for 'expiration' field
  const isInitialize = 'expiration' in response.data;

  if (isInitialize) {
    const initData = response.data as BrailInterfaces.InitializeSwapResponseData['data'];
    return {
      id: initData.id,
      requestId: initData.id,
      provider: 'brails',
      status: 'PENDING',
      source: {
        currency: initData.sourceCurrency,
        amount: parseFloat(initData.sourceAmount),
        chain: undefined,
        userId: undefined
      },
      destination: {
        currency: initData.targetCurrency,
        amount: parseFloat(initData.targetAmount),
        chain: undefined,
        userId: undefined,
        walletAddress: undefined
      },
      conversionRate: {
        amount: initData.conversionRate.amount,
        currency: initData.conversionRate.currency
      },
      fees: [
        {
          amount: parseFloat(initData.fee),
          currency: initData.sourceCurrency,
          type: 'fee' as any
        }
      ],
      createdAt: initData.createdAt,
      updatedAt: initData.updatedAt
    };
  } else {
    const finalizeData = response.data as BrailInterfaces.FinalizeSwapResponseData['data'];
    return {
      id: finalizeData.id,
      requestId: finalizeData.reference || finalizeData.id,
      provider: 'brails',
      status: finalizeData.status as any,
      source: {
        currency: '', // Not provided in finalize response
        amount: finalizeData.amount,
        chain: undefined,
        userId: undefined
      },
      destination: {
        currency: '', // Not provided in finalize response
        amount: finalizeData.amount,
        chain: undefined,
        userId: undefined,
        walletAddress: undefined
      },
      conversionRate: {
        amount: finalizeData.spotPrice,
        currency: '' // Not provided in finalize response
      },
      fees: [
        {
          amount: finalizeData.fees,
          currency: '', // Not provided
          type: 'fee' as any
        }
      ],
      createdAt: finalizeData.createdAt,
      updatedAt: finalizeData.updatedAt,
      completedAt: finalizeData.status === 'COMPLETED' ? finalizeData.updatedAt : undefined
    };
  }
}

export function mapBrailSwapToDatabase(
  response: BrailInterfaces.InitializeSwapResponseData | BrailInterfaces.FinalizeSwapResponseData,
  workspaceId: Types.ObjectId,
  integrationUserId?: Types.ObjectId
): Partial<IntegrationTransactionAttributes> {
  // Check if this is initialize or finalize response
  const isInitialize = 'expiration' in response.data;
  const swapData = response.data;

  if (isInitialize) {
    const initData = swapData as BrailInterfaces.InitializeSwapResponseData['data'];
    const totalFees = parseFloat(initData.fee);

    return {
      workspaceId,
      integrationUserId,
      provider: IntegrationProvider.Brails,
      providerTransactionId: initData.id,
      transactionType: IntegrationTransactionType.Debit,
      transactionCategory: IntegrationTransactionCategory.Swap,
      status: 'PENDING' as any,
      amount: parseFloat(initData.sourceAmount),
      currency: initData.sourceCurrency,
      fee: totalFees,
      netAmount: parseFloat(initData.sourceAmount) - totalFees,
      sourceAmount: parseFloat(initData.sourceAmount),
      sourceCurrency: initData.sourceCurrency,
      destinationAmount: parseFloat(initData.targetAmount),
      destinationCurrency: initData.targetCurrency,
      exchangeRate: parseFloat(initData.conversionRate.amount),
      reference: initData.id,
      providerData: {
        fee: initData.fee,
        conversionRate: initData.conversionRate,
        expiration: initData.expiration,
        createdAt: initData.createdAt,
        updatedAt: initData.updatedAt
      },
      raw: response,
      initiatedAt: new Date(initData.createdAt)
    };
  } else {
    const finalizeData = swapData as BrailInterfaces.FinalizeSwapResponseData['data'];
    return {
      workspaceId,
      integrationUserId,
      provider: IntegrationProvider.Brails,
      providerTransactionId: finalizeData.id,
      transactionType: IntegrationTransactionType.Debit,
      transactionCategory: IntegrationTransactionCategory.Swap,
      status: finalizeData.status as any,
      amount: finalizeData.amount,
      currency: '', // Not provided in finalize response
      fee: finalizeData.fees,
      netAmount: finalizeData.amount - finalizeData.fees,
      sourceAmount: finalizeData.amount,
      sourceCurrency: '', // Not provided
      destinationAmount: finalizeData.amount,
      destinationCurrency: '', // Not provided
      exchangeRate: parseFloat(finalizeData.spotPrice),
      reference: finalizeData.reference || finalizeData.id,
      providerData: {
        fees: finalizeData.fees,
        balanceAfter: finalizeData.balanceAfter,
        spotPrice: finalizeData.spotPrice,
        action: finalizeData.action,
        type: finalizeData.type,
        channel: finalizeData.channel,
        createdAt: finalizeData.createdAt,
        updatedAt: finalizeData.updatedAt
      },
      raw: response,
      initiatedAt: new Date(finalizeData.createdAt),
      completedAt: finalizeData.status === 'COMPLETED' ? new Date(finalizeData.updatedAt) : undefined,
      failedAt: finalizeData.status === 'FAILED' ? new Date(finalizeData.updatedAt) : undefined
    };
  }
}

export function mapDatabaseSwapToUnified(transaction: IntegrationTransactionAttributes): UnifiedTypes.UnifiedSwap {
  return {
    id: transaction.providerTransactionId,
    requestId: transaction.reference || transaction.providerTransactionId,
    provider: transaction.provider,
    status: transaction.status,
    source: {
      currency: transaction.sourceCurrency || transaction.currency,
      amount: transaction.sourceAmount || transaction.amount,
      chain: transaction.providerData?.sourceChain,
      userId: transaction.providerData?.sourceUserId
    },
    destination: {
      currency: transaction.destinationCurrency || '',
      amount: transaction.destinationAmount,
      chain: transaction.providerData?.destinationChain,
      userId: transaction.providerData?.destinationUserId,
      walletAddress: transaction.providerData?.destinationWalletAddress
    },
    conversionRate: transaction.providerData?.conversionRate || transaction.exchangeRate,
    fees: transaction.providerData?.fees,
    error: transaction.providerData?.error,
    errorDetails: transaction.providerData?.errorDetails,
    createdAt: transaction.createdAt?.toISOString() || new Date().toISOString(),
    updatedAt: transaction.updatedAt?.toISOString() || new Date().toISOString(),
    completedAt: transaction.completedAt?.toISOString()
  };
}

// ==================== PAYOUT MAPPERS ====================

/**
 * Map unified beneficiary input to Brails request
 */
export function mapToBrailBeneficiary(data: UnifiedTypes.CreateBeneficiaryInput): BrailInterfaces.AddBeneficiaryRequestData {
  return {
    reference: `ben-${Date.now()}`,
    country: data.country,
    callbackUrl: data.callbackUrl || '',
    currency: data.currency || '',
    destination: {
      type: data.type || 'bank',
      bankCode: data.bankCode,
      accountNumber: data.accountNumber,
      accountName: data.name
    },
    customerEmail: data.email || ''
  };
}
/**
 * Map Brails beneficiary response to database format
 */
export function mapBrailBeneficiaryToDatabase(
  response: BrailInterfaces.AddBeneficiaryResponseData,
  workspaceId: Types.ObjectId
): Partial<IntegrationPayoutDestinationAttributes> {
  const beneficiary = response.data;

  return {
    workspaceId,
    provider: IntegrationProvider.Brails,
    providerDestinationId: beneficiary.id,
    destinationType: (beneficiary.destination?.type || 'bank_account') as IntegrationPayoutDestinationType,

    // Beneficiary information
    beneficiaryName: beneficiary.destination?.accountName,

    // Bank account details
    accountNumber: beneficiary.destination?.accountNumber,
    accountName: beneficiary.destination?.accountName,

    // Location and currency
    country: beneficiary.country,
    currency: beneficiary.currency,

    // Status
    status: mapBrailBeneficiaryStatus(beneficiary.status),
    verificationStatus: beneficiary.status === 'active' ? 'verified' : 'pending',
    isVerified: beneficiary.status === 'active',
    isActive: beneficiary.status === 'active',
    isDeleted: false,
    providerData: {
      ...(beneficiary.destination?.network ? { network: beneficiary.destination?.network } : {}),
      destinationType: beneficiary.destination?.beneficiary?.type ? beneficiary.destination?.beneficiary.type : 'INDIVIDUAL',
      senderType: beneficiary.destination?.sender?.type ? beneficiary.destination?.sender.type : 'INDIVIDUAL',
      channel: beneficiary.destination.type
    },
    bankCode: beneficiary.destination?.bankCode,
    bankName: beneficiary.destination?.bankName,
    // Metadata
    reference: beneficiary.reference,
    label: beneficiary.destination?.accountName,

    // Raw data
    raw: response,

    createdAt: new Date(beneficiary.createdAt),
    updatedAt: new Date(beneficiary.updatedAt)
  };
}
/**
 * Map Brails beneficiary to unified
 */
export function mapBrailBeneficiaryToUnified(beneficiary: BrailInterfaces.Beneficiary): UnifiedTypes.UnifiedBeneficiary {
  return {
    id: beneficiary.id,
    provider: IntegrationProvider.Brails,
    name: beneficiary.destination?.accountName,
    accountNumber: beneficiary.destination?.accountNumber,
    country: beneficiary.country,
    currency: beneficiary.currency,
    status: beneficiary.status as any,
    reference: beneficiary.reference,
    raw: beneficiary,
    createdAt: beneficiary.createdAt,
    updatedAt: beneficiary.updatedAt
  };
}

/**
 * Map Brails beneficiary to database payout destination
 */
export function mapBrailBeneficiaryToDatabasePayoutDestination(
  beneficiary: BrailInterfaces.Beneficiary,
  workspaceId: Types.ObjectId,
  integrationUserId: Types.ObjectId
): Partial<IntegrationPayoutDestinationAttributes> {
  return {
    workspaceId,
    integrationUserId,
    provider: IntegrationProvider.Brails,
    providerDestinationId: beneficiary.id,
    destinationType: IntegrationPayoutDestinationType.BankAccount,
    beneficiaryName: beneficiary.destination?.accountName,
    accountNumber: beneficiary.destination?.accountNumber,
    accountName: beneficiary.destination?.accountName,
    country: beneficiary.country,
    currency: beneficiary.currency,
    status: mapBrailBeneficiaryStatus(beneficiary.status),
    reference: beneficiary.reference,
    isActive: beneficiary.status === 'active',
    raw: beneficiary
  };
}

function mapBrailBeneficiaryStatus(status: string): IntegrationPayoutDestinationStatus {
  const statusMap: Record<string, IntegrationPayoutDestinationStatus> = {
    active: IntegrationPayoutDestinationStatus.Active,
    pending: IntegrationPayoutDestinationStatus.Pending,
    inactive: IntegrationPayoutDestinationStatus.Pending,
    failed: IntegrationPayoutDestinationStatus.Pending
  };

  return statusMap[status.toLowerCase()] || IntegrationPayoutDestinationStatus.Pending;
}

/**
 * Map unified payout input to Brails initiate payout request
 */
export function mapToBrailPayout(data: UnifiedTypes.CreatePayoutInput): BrailInterfaces.InitiatePayoutRequestData {
  console.log('Mapping to Brail Payout with data:', data);
  return {
    amount: data.amount,
    reference: data.reference || `payout-${Date.now()}`,
    customerEmail: data.customerEmail || '', // Should be provided from context
    description: data.description || '',
    beneficiaryId: data.beneficiaryId || data.destinationId,
    sourceWalletCurrency: data.sourceCurrency,
    callbackUrl: data.callbackUrl || ''
  };
}

/**
 * Map Brails initiate payout response to unified
 */
export function mapBrailInitiatePayoutToUnified(
  response: BrailInterfaces.InitiatePayoutResponseData
): UnifiedTypes.UnifiedPayout {
  const data = response.data;

  return {
    id: data.id,
    provider: IntegrationProvider.Brails,
    amount: data.amount,
    currency: 'USD', // Brails uses cents, should convert
    fee: data.fees,
    feeCurrency: 'USD',
    status: mapBrailPayoutStatus(data.status),
    action: data.action,
    reference: data.reference,
    description: data.description,
    channel: data.channel,
    spotPrice: data.spotPrice,
    raw: response,
    createdAt: data.createdAt,
    updatedAt: data.updatedAt
  };
}

/**
 * Map Brails finalize payout response to unified
 */
export function mapBrailFinalizePayoutToUnified(
  response: BrailInterfaces.FinalizePayoutResponseData
): UnifiedTypes.UnifiedPayout {
  const data = response.data;

  return {
    id: data.id,
    provider: IntegrationProvider.Brails,
    amount: parseFloat(data.amount),
    currency: data.payoutCurrency,
    fee: parseFloat(data.fees),
    feeCurrency: data.payoutCurrency,
    status: mapBrailPayoutStatus(data.status),
    action: data.action,
    reference: data.reference,
    description: data.description,
    channel: data.channel,
    exchangeRate: parseFloat(data.exchangeRate),
    destinationAmount: data.payoutAmount,
    destinationCurrency: data.payoutCurrency,
    raw: response,
    createdAt: data.createdAt,
    updatedAt: data.updatedAt,
    completedAt: data.status.toLowerCase() === 'completed' ? data.updatedAt : undefined
  };
}

/**
 * Map Brails payout status to unified
 */
function mapBrailPayoutStatus(status: string): UnifiedTypes.PayoutStatus {
  const statusMap: Record<string, UnifiedTypes.PayoutStatus> = {
    pending: UnifiedTypes.PayoutStatus.Pending,
    processing: UnifiedTypes.PayoutStatus.Processing,
    completed: UnifiedTypes.PayoutStatus.Completed,
    success: UnifiedTypes.PayoutStatus.Completed,
    failed: UnifiedTypes.PayoutStatus.Failed,
    cancelled: UnifiedTypes.PayoutStatus.Cancelled,
    initialized: UnifiedTypes.PayoutStatus.Pending,
    finalized: UnifiedTypes.PayoutStatus.Completed
  };

  return statusMap[status.toLowerCase()] || UnifiedTypes.PayoutStatus.Pending;
}

/**
 * Map Brails payout to database transaction
 */
export function mapBrailPayoutToDatabaseTransaction(
  payout: BrailInterfaces.InitiatePayoutResponseData | BrailInterfaces.FinalizePayoutResponseData,
  workspaceId: Types.ObjectId,
  integrationUserId?: Types.ObjectId
): Partial<IntegrationTransactionAttributes> {
  const data = payout.data;
  const isFinalizedPayout = 'exchangeRate' in data;

  return {
    workspaceId,
    ...(integrationUserId ? { integrationUserId } : {}),
    provider: IntegrationProvider.Brails,
    providerTransactionId: data.id,
    transactionType: IntegrationTransactionType.Debit,
    transactionCategory: IntegrationTransactionCategory.Payout,
    transactionMethod: IntegrationTransactionMethod.BankTransfer,
    status: mapBrailPayoutStatusToIntegration(data.status),

    amount: isFinalizedPayout ? parseFloat((data as any).amount) : data.amount,
    currency: isFinalizedPayout ? (data as any).payoutCurrency : 'USD',
    fee: isFinalizedPayout ? parseFloat((data as any).fees) : data.fees,

    reference: data.reference,
    description: data.description,

    exchangeRate: isFinalizedPayout ? parseFloat((data as any).exchangeRate) : undefined,

    providerData: {
      action: data.action,
      channel: data.channel,
      type: data.type,
      companyId: (data as any).companyId,
      customerId: (data as any).customerId,
      beneficiary: (data as any).beneficiary,
      spotPrice: (data as any).spotPrice,
      payoutAmount: (data as any).payoutAmount,
      payoutCurrency: (data as any).payoutCurrency
    },

    raw: payout,

    createdAt: new Date(data.createdAt),
    updatedAt: new Date(data.updatedAt),
    completedAt:
      data.status.toLowerCase() === 'completed' || data.status.toLowerCase() === 'finalized'
        ? new Date(data.updatedAt)
        : undefined,
    failedAt: data.status.toLowerCase() === 'failed' ? new Date(data.updatedAt) : undefined
  };
}

function mapBrailPayoutStatusToIntegration(status: string): IntegrationTransactionStatus {
  const statusMap: Record<string, IntegrationTransactionStatus> = {
    pending: IntegrationTransactionStatus.Pending,
    processing: IntegrationTransactionStatus.Processing,
    completed: IntegrationTransactionStatus.Completed,
    success: IntegrationTransactionStatus.Completed,
    failed: IntegrationTransactionStatus.Failed,
    cancelled: IntegrationTransactionStatus.Cancelled,
    initialized: IntegrationTransactionStatus.Pending,
    finalized: IntegrationTransactionStatus.Completed
  };

  return statusMap[status.toLowerCase()] || IntegrationTransactionStatus.Pending;
}

/**
 * Map Brails exchange rate to unified
 */
export function mapBrailExchangeRateToUnified(
  currency: string,
  rateData: { currency: string; sellRate: number; buyRate: number }
): UnifiedTypes.UnifiedOfframpRate {
  return {
    provider: 'brails' as UnifiedTypes.ProviderTypeString,
    fromCurrency: 'USD',
    toCurrency: currency,
    conversionRate: rateData.sellRate.toString(),
    rate: rateData.sellRate,
    buyRate: rateData.buyRate,
    sellRate: rateData.sellRate,
    timestamp: new Date().toISOString()
  };
}

/**
 * Map Brails supported bank to unified
 */
export function mapBrailSupportedBankToUnified(
  bank:
    | {
        id: number;
        code: string;
        name: string;
        currency: string;
      }
    | { bankName: string; nipBankCode: string }
): UnifiedTypes.UnifiedSupportedBank {
  // Check if it's the first type (with id, code, name, currency)
  if ('id' in bank && 'code' in bank) {
    return {
      id: bank.id.toString(),
      code: bank.code,
      name: bank.name,
      currency: bank.currency
    };
  }

  // Handle the second type (with bankName, nipBankCode)
  return {
    nipBankCode: bank.nipBankCode,
    name: bank.bankName
  };
}
