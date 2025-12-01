import * as UnifiedTypes from '../../interfaces/unified';
import * as BrailInterfaces from '../../interfaces/brail';
import {
  IntegrationProvider,
  IntegrationKycStatus,
  IntegrationUserType,
  IntegrationTransactionType,
  IntegrationTransactionCategory,
  IntegrationTransactionMethod
} from '../../constants/integrations';
import { Types } from 'mongoose';
import { IntegrationUserAttributes } from '../../database/models/integrations/user';

/**
 * Maps unified CreateIndividualInput to Brail customer creation format
 */
export function mapToBrailIndividualUser(
  data: UnifiedTypes.CreateIndividualUserInput
): BrailInterfaces.CreateCustomerRequestData {
  // Validate required fields
  const errors: string[] = [];

  if (!data.phone) {
    errors.push('Phone number is required');
  }

  if (!data.countryCode) {
    errors.push('Country code is required for Brail users');
  }

  if (errors.length > 0) {
    throw new Error(`Brail individual user validation failed:\n- ${errors.join('\n- ')}`);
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
 * Maps Brail customer response to unified CreateUserResponse format
 */
export function mapBrailIndividualToUnifiedResponse(
  response: BrailInterfaces.CreateCustomerResponseData
): UnifiedTypes.CreateUserResponse {
  return {
    id: response.data.id,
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
    raw: response
  };
}

/**
 * Maps unified CreateBusinessInput to Brail customer creation format
 * Note: Brail uses the same customer endpoint for both individual and business
 */
export function mapToBrailBusinessUser(data: UnifiedTypes.CreateBusinessUserInput): BrailInterfaces.CreateCustomerRequestData {
  // Validate required fields
  const errors: string[] = [];

  if (!data.phone) {
    errors.push('Phone number is required');
  }

  if (!data.countryCode) {
    errors.push('Country code is required for Brail users');
  }

  if (errors.length > 0) {
    throw new Error(`Brail business user validation failed:\n- ${errors.join('\n- ')}`);
  }

  // Brail doesn't have separate business endpoint, so we use business name as firstName
  return {
    firstName: data.businessName,
    lastName: data.businessName, // Use business name for both fields
    email: data.email,
    phone: data.phone!,
    countryCode: data.countryCode!
  };
}

/**
 * Maps Brail customer response to unified CreateBusinessResponse format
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
    provider: IntegrationProvider.Brail,
    providerUserId: response.data.id,
    userType: userType as IntegrationUserType,
    email: response.data.email,
    phone: response.data.phone,
    country: response.data.countryCode,
    isActive: true,
    isDeleted: false,
    createdAt: new Date(response.data.createdAt),
    updatedAt: new Date(response.data.updatedAt),
    raw: response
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
/**
 * Maps unified user update data to Brail customer update format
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
 * Maps Brail update customer response to unified individual format
 */
export function mapBrailUpdateToUnifiedResponse(response: BrailInterfaces.updateCustomerResponseData): UnifiedTypes.UnifiedUser {
  return {
    id: response.data.id,
    provider: IntegrationProvider.Brail,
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
 * Maps Brail update customer response to unified business format
 */
export function mapBrailUpdateBusinessToUnifiedResponse(
  response: BrailInterfaces.updateCustomerResponseData
): UnifiedTypes.UnifiedUser {
  return {
    id: response.data.id,
    provider: IntegrationProvider.Brail,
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
 * Extracts KYC data from Brail user response for creating/updating KYC table entries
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
  // Brail doesn't return KYC status in user creation/update responses
  // Brail focuses on payments/transactions, not KYC verification
  // Return null to indicate no KYC data available from this response
  return null;
}

/**
 * Maps unified CreateVirtualAccountInput to Brail CreateVirtualAccountRequestData format
 */
export function mapToBrailVirtualAccount(
  data: UnifiedTypes.CreateVirtualAccountInput
): BrailInterfaces.CreateVirtualAccountRequestData {
  // Validate required fields for Brail virtual account
  const errors: string[] = [];

  if (!data.firstName) {
    errors.push('firstName is required for Brail virtual account');
  }

  if (!data.lastName) {
    errors.push('lastName is required for Brail virtual account');
  }

  if (!data.bvn) {
    errors.push('bvn (Bank Verification Number) is required for Brail virtual account');
  }

  if (!data.customerEmail) {
    errors.push('customerEmail is required for Brail virtual account');
  }

  if (!data.reference) {
    errors.push('reference is required for Brail virtual account');
  }

  if (!data.bank) {
    errors.push('bank is required for Brail virtual account');
  }

  if (!data.phoneNumber) {
    errors.push('phoneNumber is required for Brail virtual account');
  }

  if (errors.length > 0) {
    throw new Error(`Brail virtual account validation failed:\n- ${errors.join('\n- ')}`);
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
 * Maps Brail VirtualAccount to database IntegrationAccount format
 */
export function mapBrailToDatabaseVirtualAccount(
  response: BrailInterfaces.CreateVirtualAccountResponseData,
  workspaceId: Types.ObjectId,
  integrationUserId: Types.ObjectId
): Partial<import('../../database/models/integrations/account').IntegrationAccountAttributes> {
  const account = response.data;

  return {
    workspaceId,
    integrationUserId,
    provider: IntegrationProvider.Brail,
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
    raw: response,
    isDeleted: false,
    isPrimary: false
  };
}

/**
 * Maps CreateCardInput to Brail's CreateCardRequestData
 */
export function mapToBrailCard(data: UnifiedTypes.CreateCardInput): BrailInterfaces.CreateCardRequestData {
  // Validate required fields for Brail
  if (!data.customerEmail) {
    throw new Error('customerEmail is required for Brail card creation');
  }
  if (!data.firstName) {
    throw new Error('firstName is required for Brail card creation');
  }
  if (!data.lastName) {
    throw new Error('lastName is required for Brail card creation');
  }
  if (!data.cardBrand) {
    throw new Error('cardBrand is required for Brail card creation');
  }
  if (!data.cardType) {
    throw new Error('cardType is required for Brail card creation');
  }
  if (data.amount === undefined) {
    throw new Error('amount is required for Brail card creation');
  }
  if (!data.reference) {
    throw new Error('reference is required for Brail card creation');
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
 * Maps Brail's CardDetails to database IntegrationCard format
 */
export function mapBrailToDatabaseCard(
  card: BrailInterfaces.CardDetails,
  workspaceId: Types.ObjectId,
  integrationUserId: Types.ObjectId
) {
  return {
    workspaceId,
    integrationUserId,
    provider: IntegrationProvider.Brail as any,
    providerCardId: card.id,
    cardType: card.cardType as any,

    // Card holder information
    holderName: card.cardName,
    cardUserId: card.cardUserId,

    // Card details
    cardNumber: card.cardNumber,
    last4Digits: card.last4,
    expiryMonth: card.expiry ? card.expiry.split('/')[0] : undefined,
    expiryYear: card.expiry ? card.expiry.split('/')[1] : undefined,
    cvv: card.cvv2,
    brand: card.cardBrand,

    // Card status
    status: card.status as any,
    isFrozen: card.status === 'frozen',
    isTerminated: card.status === 'terminated',

    // Billing address
    billingAddress: card.billingAddress
      ? {
          line1: card.billingAddress.street,
          city: card.billingAddress.city,
          country: card.billingAddress.country,
          postalCode: card.billingAddress.zipCode
        }
      : undefined,

    // Card balance
    balance: {
      current: card.balance,
      available: card.balance,
      currency: 'USD' // Brail default currency
    },

    // Card metadata
    currency: 'USD',
    labelName: card.cardName,

    // Provider-specific data
    providerData: {
      cardUserId: card.cardUserId,
      customerEmail: card.customerEmail,
      customerId: card.customerId,
      reference: card.reference,
      createdStatus: card.createdStatus,
      valid: card.valid,
      expiry: card.expiry,
      createdAt: card.createdAt,
      updatedAt: card.updatedAt
    },

    // Raw data
    raw: card,
    isDeleted: false,
    isActive: card.status === 'active',
    isPrimary: false
  };
}

/**
 * Maps Unified FundCardInput into Brail TopUpCardInputData
 */
export function mapToBrailTopUp(data: UnifiedTypes.FundCardInput, providerCardId?: string): BrailInterfaces.TopUpCardInputData {
  const cardId = providerCardId || (data as any).providerCardId;
  if (!cardId) {
    throw new Error('provider card id is required to top up a Brail card');
  }

  if (data.amount === undefined || data.amount === null) {
    throw new Error('amount is required to top up a Brail card');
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
  // Brail top-up payload expects the provider card identifier and amount.
  // Include optional fields when provided (reference, idempotency key, currency, metadata).
  const payload: any = {
    card_id: providerCardId,
    amount: data.amount
  };

  if (data.currency) payload.currency = data.currency;
  if (data.reference) payload.reference = data.reference;
  if (data.idempotencyKey) payload.idempotency_key = data.idempotencyKey;
  if (data.metadata) payload.metadata = data.metadata;

  return payload;
}

/**
 * Maps Unified WithdrawFromCardInput into Brail WithdrawFromCardRequestData
 */
export function mapToBrailWithdrawFromCard(
  data: UnifiedTypes.WithdrawFromCardInput,
  providerCardId: string
): BrailInterfaces.WithdrawFromCardRequestData | any {
  const cardId = providerCardId || (data as any).providerCardId;
  if (!cardId) {
    throw new Error('provider card id is required to withdraw from a Brail card');
  }

  if (data.amount === undefined || data.amount === null) {
    throw new Error('amount is required to withdraw from a Brail card');
  }

  return {
    amount: data.amount,
    cardId,
    reference: data.reference || data.idempotencyKey || `${Date.now()}`
  };
}

/**
 * Maps Brail fund/topup card response to card update payload
 */
export function mapBrailFundResponseToCardUpdate(
  responseData: BrailInterfaces.TopUpCardTransactionData,
  existingCard: import('../../database/models/integrations/card').IntegrationCardAttributes
): Partial<import('../../database/models/integrations/card').IntegrationCardAttributes> {
  // Calculate new balance after funding
  const currentBalance = existingCard.balance?.current || 0;
  const fundAmount = typeof responseData.amount === 'number' ? responseData.amount : 0;
  const newBalance = currentBalance + fundAmount;
  const currency = responseData.currency || existingCard.currency || 'USD';

  const payload: Partial<import('../../database/models/integrations/card').IntegrationCardAttributes> = {
    balance: {
      current: newBalance,
      available: newBalance,
      currency
    },
    providerData: {
      ...(existingCard.providerData || {}),
      lastFundResponse: responseData
    },
    raw: responseData
  };

  return payload;
}

/**
 * Maps Brail fund/topup card response to transaction payload
 */
export function mapBrailFundResponseToTransactionPayload(
  responseData: BrailInterfaces.TopUpCardTransactionData,
  existingCard: import('../../database/models/integrations/card').IntegrationCardAttributes,
  input: UnifiedTypes.FundCardInput
): Partial<import('../../database/models/integrations/transaction').IntegrationTransactionAttributes> {
  const createdAt = responseData.createdAt;
  const status = responseData.status || 'completed';
  const amount = responseData.amount || input.amount;
  const currency = responseData.currency || existingCard.currency || 'USD';
  const reference = responseData.reference || input.reference || input.idempotencyKey;

  const payload: Partial<import('../../database/models/integrations/transaction').IntegrationTransactionAttributes> = {
    workspaceId: existingCard.workspaceId,
    integrationUserId: existingCard.integrationUserId,
    integrationCardId: existingCard._id,
    provider: IntegrationProvider.Brail,
    providerTransactionId: responseData.id,
    transactionType: IntegrationTransactionType.Credit,
    transactionCategory: IntegrationTransactionCategory.Topup,
    transactionMethod: IntegrationTransactionMethod.Wallet,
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
 * Maps Brail withdraw response to card update payload
 */
export function mapBrailWithdrawResponseToCardUpdate(
  responseData: BrailInterfaces.CardTransaction,
  existingCard: import('../../database/models/integrations/card').IntegrationCardAttributes
): Partial<import('../../database/models/integrations/card').IntegrationCardAttributes> {
  // Calculate new balance after withdrawal
  const currentBalance = existingCard.balance?.current || 0;
  const withdrawAmount = typeof responseData.amount === 'string' ? parseFloat(responseData.amount) : (responseData.amount || 0);
  const newBalance = Math.max(0, currentBalance - withdrawAmount); // Ensure non-negative balance
  const currency = responseData.currency || existingCard.currency || 'USD';

  const payload: Partial<import('../../database/models/integrations/card').IntegrationCardAttributes> = {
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
 * Maps Brail withdraw response to transaction payload
 */
export function mapBrailWithdrawResponseToTransactionPayload(
  responseData: BrailInterfaces.CardTransaction,
  existingCard: import('../../database/models/integrations/card').IntegrationCardAttributes,
  input: UnifiedTypes.WithdrawFromCardInput
): Partial<import('../../database/models/integrations/transaction').IntegrationTransactionAttributes> {
  const createdAt = responseData.createdAt;
  const status = responseData.status || 'completed';
  const amount = parseFloat(responseData.amount) || input.amount;
  const currency = responseData.currency || existingCard.currency || 'USD';
  const reference = responseData.reference || input.reference || input.idempotencyKey;

  const payload: Partial<import('../../database/models/integrations/transaction').IntegrationTransactionAttributes> = {
    workspaceId: existingCard.workspaceId,
    integrationUserId: existingCard.integrationUserId,
    integrationCardId: existingCard._id,
    provider: IntegrationProvider.Brail,
    providerTransactionId: responseData.id,
    transactionType: IntegrationTransactionType.Debit,
    transactionCategory: IntegrationTransactionCategory.Withdrawal,
    transactionMethod: IntegrationTransactionMethod.Wallet,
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
// ...existing code...
