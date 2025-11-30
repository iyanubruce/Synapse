import * as UnifiedTypes from '../../interfaces/unified';
import * as BrailInterfaces from '../../interfaces/brail';
import { IntegrationProvider, IntegrationKycStatus, IntegrationUserType } from '../../constants/integrations';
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
