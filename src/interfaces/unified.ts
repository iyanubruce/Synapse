import { IntegrationProvider } from '../constants/integrations';
import * as GraphTypes from './graph';

// Enums for type safety
export enum ProviderType {
  HifiBridge = 'hifibridge',
  Graph = 'graph',
  Brails = 'brails'
}

export enum UserType {
  Individual = 'individual',
  Business = 'business'
}

export enum BlockchainType {
  Polygon = 'POLYGON',
  Ethereum = 'ETHEREUM',
  Solana = 'SOLANA',
  Base = 'BASE'
}

export enum KycLevel {
  Preliminary = 'preliminary',
  Basic = 'basic'
}

export enum IdLevel {
  Primary = 'primary',
  Secondary = 'secondary'
}

export enum AccountStatus {
  Active = 'active',
  Inactive = 'inactive',
  Pending = 'pending',
  Closed = 'closed'
}

export enum AccountType {
  Virtual = 'virtual',
  Wallet = 'wallet',
  Bank = 'bank',
  PayoutDestination = 'payout_destination'
}

export enum CardType {
  Virtual = 'virtual',
  Physical = 'physical'
}

export enum CardStatus {
  Active = 'active',
  Inactive = 'inactive',
  Frozen = 'frozen',
  Terminated = 'terminated'
}

export enum TransactionType {
  Credit = 'credit',
  Debit = 'debit'
}

export enum TransactionStatus {
  Pending = 'pending',
  Completed = 'completed',
  Failed = 'failed',
  Reversed = 'reversed'
}

export enum BeneficiaryType {
  Individual = 'individual',
  Business = 'business'
}

export enum DocumentStatus {
  Pending = 'pending',
  Approved = 'approved',
  Rejected = 'rejected',
  UnderReview = 'under_review'
}

export enum DocumentEntityType {
  Individual = 'individual',
  Business = 'business',
  Ubo = 'ubo'
}

export enum DocumentSubType {
  Front = 'front',
  Back = 'back',
  Single = 'single'
}

export enum KycStatusEnum {
  Inactive = 'inactive',
  Created = 'created',
  Pending = 'pending',
  Incomplete = 'incomplete',
  RfiPending = 'rfi_pending',
  Active = 'active',
  Rejected = 'rejected',
  ContactSupport = 'contact_support',
  AwaitingQuestionnaire = 'awaiting_questionnaire',
  AwaitingUbo = 'awaiting_ubo',
  NotStarted = 'not_started',
  Offboarded = 'offboarded',
  Paused = 'paused',
  UnderReview = 'under_review'
}

export enum Environment {
  Test = 'test',
  Live = 'live',
  Sandbox = 'sandbox'
}

export type ProviderTypeString = 'hifibridge' | 'graph' | 'brails';
export type CreateUserInput = CreateIndividualUserInput | CreateBusinessUserInput;
export interface CreateIndividualUserInput {
  type: 'individual' | UserType.Individual;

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
  chains?: (BlockchainType | 'POLYGON' | 'ETHEREUM' | 'SOLANA' | 'BASE')[];
  signedAgreementId?: string;
  ipAddress?: string;

  // Graph specific
  bankIdNumber?: string; // BVN for Nigeria
  kycLevel?: 'preliminary' | 'basic' | KycLevel;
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
  type: 'business' | UserType.Business;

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
  chains?: (BlockchainType | 'POLYGON' | 'ETHEREUM' | 'SOLANA' | 'BASE')[];
  signedAgreementId?: string;
  ipAddress?: string;

  // Graph specific
  kycLevel?: 'preliminary' | 'basic' | KycLevel;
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
  provider: 'hifibridge' | 'graph' | 'brails' | ProviderType;
  type: 'individual' | 'business' | UserType;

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
  provider: 'hifibridge' | 'graph' | 'brails' | ProviderType;
  type: 'business' | UserType.Business;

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
  provider: IntegrationProvider;
  type: 'individual' | 'business' | UserType;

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

  // KYC-related fields (when KYC data is embedded)
  kycStatus?: string;
  kycLevel?: string;
  verificationStatus?: string;
  idUpload?: string;
  idUploadType?: string;
  bankIdType?: string;

  // User status (not KYC status)
  status?: string;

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
  status: 'active' | 'inactive' | AccountStatus;
  createdAt: string;
}

export interface UnifiedCard {
  id: string;
  userId: string;
  cardNumber: string;
  cardType: 'virtual' | 'physical' | CardType;
  balance: number;
  currency: string;
  status: 'active' | 'inactive' | 'frozen' | CardStatus;
  expiry: string;
  createdAt: string;
}

export interface UnifiedTransaction {
  id: string;
  amount: number;
  currency: string;
  type: 'credit' | 'debit' | TransactionType;
  status: 'pending' | 'completed' | 'failed' | TransactionStatus;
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
  status: 'active' | 'inactive' | AccountStatus;
}

export interface CreateDocumentInput {
  entityId: string;
  entityType: 'person' | 'business' | 'ubo';
  type: string;
  subType?: string;
  url?: string;
  fileId?: string;
  fileName?: string;
  issuingCountry?: string;
  issueDate?: string;
  expiryDate?: string;
  documentNumber?: string;
  description?: string;
  uboId?: string;
}

export interface UnifiedDocument {
  id: string;
  provider?: ProviderType;
  entityId: string;
  entityType?: 'person' | 'business' | 'ubo';
  type: string;
  subType?: string;
  category?: string;
  fileName?: string;
  fileUrl?: string;
  fileId?: string;
  fileSize?: number;
  mimeType?: string;
  url?: string;
  status: DocumentStatus;
  verificationStatus?: string;
  verificationNotes?: string;
  documentNumber?: string;
  issuingCountry?: string;
  issuingAuthority?: string;
  issueDate?: string;
  expiryDate?: string;
  extractedData?: Record<string, any>;
  uploadedAt?: string;
  submittedAt?: string;
  verifiedAt?: string;
  createdAt: string;
  updatedAt?: string;
  raw?: any;
}

export interface UnifiedUbo {
  id: string;
  provider: ProviderType | ProviderTypeString;
  businessId: string;
  personId?: string;

  // Role and control information
  role?: string;
  roles?: ('UBO' | 'DIRECTOR' | 'REPRESENTATIVE' | 'SHAREHOLDER')[];
  businessTitle?: string;

  // Personal information
  firstName?: string;
  firstNameLocal?: string;
  middleName?: string;
  middleNameLocal?: string;
  lastName?: string;
  lastNameLocal?: string;
  dateOfBirth?: string;
  gender?: 'M' | 'F';

  // Contact information
  email?: string;
  phone?: string;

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

  // Nationality and place of birth
  nationality?: string;
  countryOfBirth?: string;
  stateOfBirth?: string;
  placeOfBirth?: string;

  // Tax information
  taxIdentificationNumber?: string;
  taxResidenceCountry?: string;

  // Government ID
  govIdType?: 'PASSPORT' | 'ID_CARD' | 'DRIVERS';
  govIdCountry?: string;
  govIdNumber?: string;
  govIdFrontUrl?: string;
  govIdBackUrl?: string;
  govIdIssuanceDate?: string;
  govIdExpirationDate?: string;
  govIdIssuanceAuthority?: string;

  // Proof of address
  proofOfAddressType?: 'UTILITY_BILL' | 'BANK_STATEMENT' | 'RENTAL_AGREEMENT' | 'TAX_DOCUMENT';
  proofOfAddressUrl?: string;

  // Authorization and supplementary documents
  authLetterUrl?: string;
  supplementaryInfo?: string;
  supplementaryUrl?: string;

  // Ownership and control
  share?: number;
  shareProportion?: number;
  hasOwnership?: boolean;
  hasControl?: boolean;
  isSigner?: boolean;

  // Relationship tracking
  relationshipEstablishedAt?: string;

  // Documents
  documents?: UnifiedDocument[];

  // Timestamps
  createdAt?: string;
  updatedAt?: string;

  // Raw provider response
  raw?: any;
}

export interface ProviderCredentials {
  provider: ProviderType | ProviderTypeString;
  apiKey?: string;
  secretKey?: string;
  baseUrl: string;
  clientId?: string;
  clientSecret?: string;
  environment?: 'test' | 'live' | 'sandbox' | Environment;
}

export interface KycStatus {
  userId?: string;
  status?: KycStatusEnum | string;
  rails?: string[];
  lastUpdated?: string;
  details?: any;
  // raw provider response for fields we don't yet model
  raw?: any;
}

export interface KycRequirements {
  userId?: string;
  rails?: string[];

  // Documents required for KYC/KYB
  requiredDocuments?: Array<{
    documentType: string;
    subTypes?: Array<DocumentSubType | string>;
    required?: boolean;
    maxFiles?: number;
    instructions?: string;
  }>;

  // Individual fields required (e.g. address, id_number)
  requiredFields?: Array<{
    field: string;
    required?: boolean;
    examples?: string[];
  }>;

  // Optional questionnaires or challenge questions
  questionnaires?: Array<{
    id?: string;
    title?: string;
    questions?: Array<{
      id?: string;
      text: string;
      required?: boolean;
      type?: string;
      options?: string[];
    }>;
  }>;

  // Fallback to store original provider response
  raw?: any;
}

export interface UnifiedKyc {
  id: string;
  userId: string; // Reference to UnifiedUser
  provider: ProviderType | ProviderTypeString;
  providerUserId: string;

  // KYC Status and Level
  kycStatus: KycStatusEnum | string;
  kycLevel?: KycLevel | string;
  verificationStatus?: string;

  // Rails (for HiFi Bridge)
  rails?: string[];

  // KYC Submission tracking
  submittedAt?: string;
  reviewedAt?: string;
  lastUpdated?: string;

  // Requirements tracking
  requiredDocuments?: Array<{
    documentType: string;
    subTypes?: string[];
    required?: boolean;
    submitted?: boolean;
    verified?: boolean;
    maxFiles?: number;
  }>;

  requiredFields?: Array<{
    field: string;
    required?: boolean;
    completed?: boolean;
  }>;

  // Questionnaires (for compliance)
  questionnaires?: Array<{
    id: string;
    title?: string;
    completed?: boolean;
    completedAt?: string;
    responses?: Record<string, any>;
  }>;

  // Review and rejection details
  reviewDetails?: {
    answer?: string; // 'APPROVED', 'REJECTED', 'RFI'
    rejectType?: string;
    rejectReason?: string;
    reviewedBy?: string;
    notes?: string;
  };

  // Status flags
  isActive: boolean;
  isDeleted: boolean;

  // Timestamps
  createdAt: string;
  updatedAt?: string;

  // Raw provider KYC response
  raw?: any;
}
