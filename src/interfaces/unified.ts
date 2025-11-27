import * as GraphTypes from './graph';

export type ProviderType = 'hifibridge' | 'graph' | 'brails';
export type CreateUserInput = CreateIndividualUserInput | CreateBusinessUserInput;
export interface CreateIndividualUserInput {
  type: 'individual';

  // Individual fields
  firstName: string;
  lastName: string;
  middleName?: string;
  nameOther?: string;

  // Contact information
  email: string;
  phone?: string;
  dateOfBirth: string;

  // Identity
  idType: string | GraphTypes.GraphIdType;
  idNumber: string;
  idCountry: string;
  idLevel?: string;

  // Address
  address: {
    line1: string;
    line2?: string;
    city: string;
    state: string;
    stateProvinceRegion?: string;
    country: string;
    postalCode: string;
    zipCode?: string;
  };

  // HiFi Bridge specific
  chains?: ('POLYGON' | 'ETHEREUM' | 'SOLANA' | 'BASE')[];
  signedAgreementId?: string;
  ipAddress?: string;

  // Graph specific
  bankIdNumber?: string; // BVN for Nigeria
  kycLevel?: 'preliminary' | 'basic';
  backgroundInformation?: {
    employmentStatus?: string;
    occupation?: string;
    primaryPurpose?: string;
    sourceOfFunds?: string;
    expectedMonthlyInflow?: number;
  };
  documents?: Array<{
    type: string;
    url: string;
    issueDate?: string;
    expiryDate?: string;
  }>;

  // Brail specific
  countryCode?: string;
}

export interface CreateBusinessUserInput {
  type: 'business';

  // Business identification
  businessName: string;
  businessType?: string;
  industry?: string;
  businessRegistrationNumber?: string;
  dateOfFormation?: string;

  // Contact information
  email: string;
  phone?: string;

  // Address
  address: {
    line1: string;
    line2?: string;
    city: string;
    state: string;
    stateProvinceRegion?: string;
    country: string;
    postalCode: string;
    zipCode?: string;
  };

  // Ultimate Beneficial Owners
  ultimateBeneficialOwners?: Array<{
    id: string;
    firstName: string;
    lastName: string;
    dateOfBirth: string;
    hasControl: boolean;
    isSigner: boolean;
    share?: number;
  }>;

  // HiFi Bridge specific
  chains?: ('POLYGON' | 'ETHEREUM' | 'SOLANA' | 'BASE')[];
  signedAgreementId?: string;
  ipAddress?: string;

  // Graph specific
  kycLevel?: 'preliminary' | 'basic';
  serviceInformation?: {
    estimatedAnnualRevenue?: number;
    expectedMonthlyInflow?: number;
    financialServicesUsage?: boolean;
    thirdPartyUsage?: boolean;
  };
  documents?: Array<{
    type: string;
    url: string;
    issueDate?: string;
    expiryDate?: string;
  }>;

  // Brail specific
  countryCode?: string;
}

export interface CreateUserResponse {
  id: string;
  provider: 'hifibridge' | 'graph' | 'brails';
  type: 'individual' | 'business';

  // Individual user fields
  firstName?: string;
  lastName?: string;
  middleName?: string;
  nameOther?: string; // Graph

  // Business user fields
  businessName?: string;
  businessType?: string;

  // Contact information
  email: string;
  phone?: string;
  phoneNumber?: string; // Graph uses phone_number

  // Address
  address?: {
    line1?: string;
    line2?: string;
    city?: string;
    state?: string;
    stateProvinceRegion?: string;
    country?: string;
    postalCode?: string;
  };

  // Identity (Graph specific)
  dateOfBirth?: string; // Graph: dob
  idType?: string;
  idNumber?: string;
  idCountry?: string;
  idLevel?: string; // Graph: 'primary' | 'secondary'

  // KYC/Status information
  status?: string; // HiFi: status, Graph: status, Brail: N/A
  kycStatus?: string; // HiFi: kycStatus, Graph: kyc_status
  kycLevel?: string; // Graph: kyc_level (preliminary, basic)

  // HiFi Bridge specific
  wallets?: {
    [key: string]: {
      ETHEREUM?: { address?: string };
      POLYGON?: { address?: string };
      SOLANA?: { address?: string };
      BASE?: { address?: string };
    };
  };
  tosAccepted?: boolean;
  signedAgreementId?: string;

  // Brail specific
  blacklist?: boolean; // Brail returns blacklist status
  countryCode?: string; // Brail
  customerId?: string; // Brail

  // Graph specific
  backgroundInformation?: {
    employmentStatus?: string;
    occupation?: string;
    primaryPurpose?: string;
    sourceOfFunds?: string;
    expectedMonthlyInflow?: number;
  };

  // Timestamps
  createdAt: string;
  updatedAt?: string;

  // Deletion status
  isDeleted?: boolean; // Graph returns is_deleted

  // Metadata
  meta?: string; // Graph returns meta

  // Store complete provider response
  raw?: any;
}

export interface CreateBusinessResponse {
  id: string;
  provider: 'hifibridge' | 'graph' | 'brails';
  type: 'business';

  // Business identification
  businessName: string;
  businessType?: string; // HiFi Bridge
  industry?: string; // Graph

  // Contact information
  email: string;
  phone?: string;

  // Address
  address?: {
    line1?: string;
    addressLine1?: string; // HiFi Bridge format
    line2?: string;
    addressLine2?: string;
    city?: string;
    state?: string;
    stateProvinceRegion?: string; // HiFi Bridge format
    country?: string;
    postalCode?: string;
  };

  // KYC/Verification status
  status?: string;
  kycStatus?: string;
  kycLevel?: string; // Graph: preliminary, basic

  // HiFi Bridge specific
  wallets?: {
    [chain: string]: {
      address?: string;
    };
  };
  signedAgreementId?: string;
  tosAccepted?: boolean;

  // Ultimate Beneficial Owners
  ultimateBeneficialOwners?: Array<{
    firstName?: string;
    lastName?: string;
    dateOfBirth?: string;
    hasControl?: boolean;
    isSigner?: boolean;
    share?: number;
    personId?: string;
  }>;
  countryCode?: string; // Brail specific
  blacklist?: boolean; // Brail specific
  // Graph specific
  serviceInformation?: {
    estimatedAnnualRevenue?: number;
    expectedMonthlyInflow?: number;
    financialServicesUsage?: boolean;
    thirdPartyUsage?: boolean;
  };

  // Metadata
  isDeleted?: boolean;
  createdAt: string;
  updatedAt?: string;
  meta?: string; // Graph

  // Store complete provider response
  raw?: any;
}

export interface UnifiedUser {
  id: string;
  provider: 'hifibridge' | 'graph' | 'brails';
  type: 'individual' | 'business';

  // Individual user fields
  firstName?: string;
  lastName?: string;
  middleName?: string;
  nameOther?: string;

  // Business user fields
  businessName?: string;
  businessType?: string;
  industry?: string;

  // Contact information
  email: string;
  phone?: string;

  // Address
  address?: {
    line1?: string;
    addressLine1?: string;
    line2?: string;
    addressLine2?: string;
    city?: string;
    state?: string;
    stateProvinceRegion?: string;
    country?: string;
    postalCode?: string;
    zipCode?: string;
  };

  // Identity (individual specific)
  dateOfBirth?: string;
  idType?: string;
  idNumber?: string;
  idCountry?: string;
  idLevel?: string;
  bankIdNumber?: string; // Graph: BVN for Nigeria

  // KYC/Status information
  status?: string;
  kycStatus?: string;
  kycLevel?: string;

  // HiFi Bridge specific
  wallets?: {
    [key: string]: {
      ETHEREUM?: { address?: string };
      POLYGON?: { address?: string };
      SOLANA?: { address?: string };
      BASE?: { address?: string };
    };
  };
  tosAccepted?: boolean;
  signedAgreementId?: string;

  // Brail specific
  blacklist?: boolean;
  countryCode?: string;
  customerId?: string;
  ipAddress?: string;
  // Graph specific - Individual
  backgroundInformation?: {
    employmentStatus?: string;
    occupation?: string;
    primaryPurpose?: string;
    sourceOfFunds?: string;
    expectedMonthlyInflow?: number;
  };

  // Graph specific - Business
  serviceInformation?: {
    estimatedAnnualRevenue?: number;
    expectedMonthlyInflow?: number;
    financialServicesUsage?: boolean;
    thirdPartyUsage?: boolean;
  };

  // Ultimate Beneficial Owners (business specific)
  ultimateBeneficialOwners?: Array<{
    id?: string;
    firstName?: string;
    lastName?: string;
    dateOfBirth?: string;
    hasControl?: boolean;
    isSigner?: boolean;
    share?: number;
    personId?: string;
  }>;

  // Documents
  documents?: Array<{
    type: string;
    url: string;
    issueDate?: string;
    expiryDate?: string;
  }>;

  // Timestamps
  createdAt: string;
  updatedAt?: string;

  // Deletion status
  isDeleted?: boolean;

  // Metadata
  meta?: string;

  // Store complete provider response
  raw?: any;
}
export interface UnifiedAccount {
  id: string;
  userId: string;
  accountNumber: string;
  routingNumber?: string;
  currency: string;
  balance: number;
  status: 'active' | 'inactive';
  createdAt: string;
}

export interface UnifiedCard {
  id: string;
  userId: string;
  cardNumber: string;
  cardType: 'virtual' | 'physical';
  balance: number;
  currency: string;
  status: 'active' | 'inactive' | 'frozen';
  expiry: string;
  createdAt: string;
}

export interface UnifiedTransaction {
  id: string;
  amount: number;
  currency: string;
  type: 'credit' | 'debit';
  status: 'pending' | 'completed' | 'failed';
  description: string;
  createdAt: string;
}

export interface UnifiedBeneficiary {
  id: string;
  name: string;
  accountNumber: string;
  bankCode?: string;
  country: string;
  currency: string;
  status: 'active' | 'inactive';
}

export interface UnifiedDocument {
  id: string;
  entityId: string;
  type: string;
  url: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
}

export interface ProviderCredentials {
  provider: ProviderType;
  apiKey?: string;
  secretKey?: string;
  baseUrl: string;
  clientId?: string;
  clientSecret?: string;
}
