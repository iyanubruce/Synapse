import {
  IntegrationProvider,
  IntegrationTransactionType,
  IntegrationTransactionCategory,
  IntegrationTransactionMethod,
  IntegrationTransactionStatus
} from '../constants/integrations';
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

export interface UnifiedCard {
  id: string;
  userId: string;
  holderType?: string; // Graph: 'person' | 'business'
  cardholderName?: string; // Graph: cardholder_name, Brail: cardName
  customerEmail?: string; // Brail specific

  // Card Details
  cardNumber?: string;
  cardNumberMasked?: string;
  last4?: string;
  cardBrand: string;
  cardType: 'virtual' | 'physical' | CardType;
  label?: string;

  // Financial Information
  balance: number;
  currency: string;

  // Security Details
  expMonth?: number; // Graph: exp_month
  expYear?: number; // Graph: exp_year
  expiry?: string; // Brail: expiry (formatted string)
  cvv?: string; // Graph: cvv, Brail: cvv2
  pin?: string; // Graph: pin (encrypted)

  // Billing Information
  billingAddress?: {
    street?: string;
    city?: string;
    state?: string;
    country?: string;
    countryCode?: string;
    zipCode?: string;
    postalCode?: string;
  };

  // Status and Metadata
  status: 'active' | 'inactive' | 'frozen' | 'terminated' | 'deleted' | 'invalid' | CardStatus;
  reference?: string; // Brail: reference (transaction or creation reference)
  createdStatus?: string; // Brail: createdStatus (card creation workflow status)

  // Timestamps
  createdAt: string;
  updatedAt?: string;

  // Provider Information
  provider: IntegrationProvider;
  providerId: string; // Original ID from the provider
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

export interface ListBankAccountsRequestData {
  page?: number;
  per_page?: number;
  from?: string;
  to?: string;
  settlement_currency?: 'USD' | 'NGN';
  currency?: 'USD' | 'NGN' | 'GBP' | 'EUR';
  label?: string;
  status?: 'active' | 'inactive';
  provider?: 'internal' | 'anchor';
  kind?: 'standard';
  type?: 'person' | 'business';
  holder_type?: 'person' | 'business';
  autosweep_enabled?: boolean;
  created_at_from?: string;
  created_at_to?: string;
  updated_at_from?: string;
  updated_at_to?: string;
}

export interface UnifiedBankAccount {
  id: string;
  provider: ProviderType | ProviderTypeString;
  holderId: string;
  holderType: 'person' | 'business';

  // Account identification
  accountNumber: string;
  accountName?: string;
  routingNumber?: string;
  iban?: string;
  swiftCode?: string;
  checkNumber?: string;

  // Bank information
  bankName?: string;
  bankCode?: string;
  bankAddress?: {
    line1?: string;
    line2?: string;
    city?: string;
    state?: string;
    country?: string;
    postalCode?: string;
    zipCode?: string;
  };

  // Beneficiary information (for external accounts)
  beneficiaryAddress?: {
    line1?: string;
    line2?: string;
    city?: string;
    state?: string;
    country?: string;
    postalCode?: string;
  };

  // Account details
  label?: string;
  currency: string;
  currencySettlement?: string;
  balance?: number;
  creditPending?: number;
  debitPending?: number;

  // Account type and kind
  accountType?: 'checking' | 'savings' | string;
  type?: string;
  kind?: string;

  // Routing options (Graph)
  routingOptions?: Array<{
    routingNumber: string;
    supportedRails: string[];
  }>;

  // Status and configuration
  status: AccountStatus | 'active' | 'inactive';
  statusDescription?: string;
  blockExpiry?: string;
  autosweepEnabled?: boolean;
  whitelistEnabled?: boolean;

  // Whitelist destinations
  whitelist?: Array<{
    id?: string;
    accountNumber: string;
    accountName?: string;
    bankId?: string;
    bankCode?: string;
  }>;

  provider_type?: string;

  isDeleted?: boolean;

  createdAt: string;
  updatedAt?: string;

  meta?: string;

  raw?: any;
}

export interface CreateBankAccountInput {
  // Required fields
  rail: 'onramp' | 'offramp';
  type:
    | 'us'
    | 'brazil'
    | 'colombia'
    | 'argentina'
    | 'mexico'
    | 'africa'
    | 'brazilGlobalNetwork'
    | 'nigeriaGlobalNetwork'
    | 'mexicoGlobalNetwork'
    | 'hongKongGlobalNetwork'
    | 'chinaGlobalNetwork';

  // Account holder information (optional for some providers)
  accountHolder?: {
    type: 'individual' | 'business';
    name: string;
    email?: string;
    phone?: string;
    address?: {
      line1: string;
      line2?: string;
      city: string;
      state?: string;
      country: string;
      postalCode: string;
    };
    idType?: string;
    idNumber?: string;
    dateOfBirth?: string;
    nationality?: string;
    formationDate?: string;
  };

  // US account details
  us?: {
    transferType?: 'ach' | 'wire';
    accountType: 'Checking' | 'Savings';
    accountNumber?: string;
    routingNumber?: string;
    iban?: string;
    swiftCode?: string;
    bankName: string;
    bankAddress?: {
      line1: string;
      line2?: string;
      city: string;
      state?: string;
      country: string;
      postalCode: string;
    };
    currency: 'usd';
  };

  // Brazil account details (PIX)
  brazil?: {
    pixKey: string;
    currency: 'brl';
  };

  // Colombia account details
  colombia?: {
    bankName?: string;
    bankCode?: string;
    accountNumber: string;
    accountType: 'checking' | 'savings';
    currency: 'cop';
  };

  // Argentina account details
  argentina?: {
    accountType: 'CVU' | 'CBU' | 'ALIAS';
    accountNumber: string;
    currency: 'ars';
  };

  // Mexico account details (SPEI)
  mexico?: {
    speiProtocol?: 'clabe' | 'debitcard' | 'phonenum';
    speiInstitutionCode?: string;
    speiClabe: string;
    currency: 'mxn';
  };

  // Africa account details
  africa?: {
    financialInstitute: string;
    accountType: 'momo' | 'bank';
    accountNumber?: string;
    currency: string;
    country: string;
  };

  // Brazil Global Network
  brazilGlobalNetwork?: {
    email?: string;
    phone?: string;
    pix?: string;
    currency: 'brl';
  };

  // Nigeria Global Network
  nigeriaGlobalNetwork?: {
    bankName: string;
    accountNumber: string;
    currency: 'ngn';
  };

  // Mexico Global Network
  mexicoGlobalNetwork?: {
    speiClabe: string;
    currency: 'mxn';
  };

  // Hong Kong Global Network
  hongKongGlobalNetwork?: {
    bankName: string;
    accountNumber: string;
    swiftCode: string;
    currency: 'hkd' | 'usd';
  };

  // China Global Network
  chinaGlobalNetwork?: {
    bankName: string;
    accountNumber: string;
    swiftCode: string;
    currency: 'usd' | 'cny';
  };
}

export interface AddWhitelistAccountsInput {
  accountNumber: string;
  accountName?: string;
  bankId?: string;
}
export interface WhitelistAccount {
  id?: string;
  accountNumber: string;
  accountName?: string;
  bankId?: string;
  bankCode?: string;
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

export interface ListVirtualAccountsRequestData {
  // Provider filter
  provider?: ProviderType | ProviderTypeString;

  // User filters
  userId?: string;
  integrationUserId?: string;

  // Account filters
  accountNumber?: string;
  accountName?: string;
  reference?: string;
  currency?: string;
  status?: AccountStatus | string;

  // Virtual account specific filters
  virtualAccountType?: string;

  // HiFi Bridge specific filters
  sourceCurrency?: 'usd' | string;
  destinationCurrency?: 'usdc' | 'usdt' | string;
  destinationChain?: 'POLYGON' | 'ETHEREUM' | 'SOLANA' | 'BASE' | string;

  // Bank filters
  bankName?: string;
  bankCode?: string;

  // Status filters
  isActive?: boolean;
  isDeleted?: boolean;
  isPrimary?: boolean;

  // Date range filters
  createdBefore?: string;
  createdAfter?: string;
  createdAtFrom?: Date | string;
  createdAtTo?: Date | string;
  updatedAtFrom?: Date | string;
  updatedAtTo?: Date | string;

  // Pagination
  page?: number;
  limit?: number;

  // Sorting
  order?: 'asc' | 'desc' | string;
  sort?: string | Record<string, 1 | -1>;
  sortBy?: string;

  // Cursor pagination (for HiFi Bridge)
  nextCursor?: string;
}

export interface ListVirtualAccountTransactionsRequestData {
  // Virtual account identifier (required in implementation)
  accountId?: string;

  // Pagination
  page?: number;
  per_page?: number;
  take?: number;
  limit?: number;
  skip?: number;

  // Sorting
  order?: 'asc' | 'desc';
  sort?: string;

  // Filtering by date range
  from?: string;
  to?: string;
  created_at_from?: string;
  created_at_to?: string;
  completed_at_from?: string;
  completed_at_to?: string;

  // Transaction filters
  status?: IntegrationTransactionStatus | string;
  transactionType?: IntegrationTransactionType | 'credit' | 'debit';
  transactionCategory?: IntegrationTransactionCategory | string;
  transactionMethod?: IntegrationTransactionMethod | string;
  currency?: string;

  // Amount filters
  min_amount?: number;
  max_amount?: number;

  // Reference/ID filters
  reference?: string;
  external_reference?: string;
  provider_transaction_id?: string;

  // Provider-specific
  provider?: IntegrationProvider | string;
}

export interface CreateVirtualAccountInput {
  // User identifier (required)

  // HiFi Bridge fields
  sourceCurrency?: 'usd' | string;
  destinationCurrency?: 'usdc' | 'usdt' | string;
  destinationChain?: 'POLYGON' | 'ETHEREUM' | 'SOLANA' | 'BASE' | BlockchainType | string;
  externalWalletId?: string;

  // Brail fields
  firstName?: string;
  lastName?: string;
  bvn?: string;
  dateOfBirth?: string;
  customerEmail?: string;
  reference?: string;
  bank?: string;
  phoneNumber?: string;

  // Common fields
  currency?: string;
  accountName?: string;
  customerId?: string;
}

export interface CreateCardInput {
  // Holder identification (required)
  person_id?: string; // Graph specific
  business_id?: string; // Graph specific

  // Brail specific fields
  customerEmail?: string;
  firstName?: string;
  lastName?: string;
  reference?: string;

  // Card details
  label?: string; // Graph: card label/name
  cardBrand?: string; // Brail: 'visa', 'mastercard', etc.
  cardType?: string; // Brail: 'virtual', 'physical'

  // Funding/Amount
  funding_amount?: number; // Graph: initial funding amount
  amount?: number; // Brail: card creation amount

  // Security settings (Graph specific)
  secure_settings?: {
    atm_withdrawal_enabled?: boolean;
    online_payment_enabled?: boolean;
    contactless_payment_enabled?: boolean;
    daily_withdrawal_limit?: number;
    daily_payment_limit?: number;
    [key: string]: any;
  };

  // Common fields
  currency?: string;
}

export interface FundCardInput {
  // Target card identifiers
  cardId?: string; // local DB id

  // Amount to fund (required)
  amount: number;
  currency?: string;

  // Optional reference/idempotency
  reference?: string;
  idempotencyKey?: string;

  // Source of funds/context (e.g., 'wallet', 'external')
  source?: string;

  // Any provider-specific metadata
  metadata?: Record<string, any>;
}
export interface ListCardsRequestData {
  // Provider filter
  provider?: ProviderType | ProviderTypeString;

  // User filters
  userId?: string;

  // Card filters
  cardId?: string;
  cardType?: 'virtual' | 'physical' | CardType | string;
  cardBrand?: string;
  status?: 'active' | 'inactive' | 'frozen' | 'terminated' | 'deleted' | 'invalid' | CardStatus | string;
  currency?: string;
  last4?: string;

  // Holder filters
  holderType?: 'person' | 'business' | string;

  // Status filters
  isActive?: boolean;
  isDeleted?: boolean;
  isFrozen?: boolean;
  isTerminated?: boolean;
  isPrimary?: boolean;

  // Date range filters
  createdBefore?: string;
  createdAfter?: string;
  createdAtFrom?: Date | string;
  createdAtTo?: Date | string;
  updatedAtFrom?: Date | string;
  updatedAtTo?: Date | string;
  activatedAtFrom?: Date | string;
  activatedAtTo?: Date | string;

  // Pagination
  page?: number;
  per_page?: number;
  take?: number;
  limit?: number;
  skip?: number;

  // Sorting
  order?: 'asc' | 'desc' | string;
  sort?: string | Record<string, 1 | -1>;
  sortBy?: string;
}

export interface UnifiedVirtualAccount {
  id: string;
  provider: ProviderType | ProviderTypeString;
  userId: string; // Reference to user who owns this virtual account
  providerUserId?: string; // Provider's user ID

  // Account identifiers
  accountNumber: string;
  accountName?: string;
  reference?: string;

  // Bank information
  bankName?: string;
  bankCode?: string;
  bankAddress?: string;
  swiftCode?: string;

  // Currency and payment rails
  currency: string;
  paymentRails?: string[]; // e.g., ['ach', 'wire', 'rtp']

  // Account status
  status: AccountStatus | string;

  // Routing information (for HiFi Bridge ACH/Wire/RTP)
  routingInformation?: {
    ach?: {
      routingNumber: string;
      accountNumber: string;
    };
    wire?: {
      routingNumber: string;
      accountNumber: string;
    };
    rtp?: {
      routingNumber: string;
      accountNumber: string;
    };
  };

  // Beneficiary information (for HiFi Bridge)
  beneficiary?: {
    name: string;
    address: string;
  };

  // Destination information (for crypto conversion - HiFi Bridge)
  destination?: {
    chain?: string; // e.g., 'POLYGON', 'ETHEREUM'
    currency?: string; // e.g., 'usdc', 'usdt'
    walletAddress?: string;
    externalWalletId?: string | null;
  };

  // Deposit instructions
  depositInstructions?: {
    bankName?: string;
    bankAddress?: string;
    swiftCode?: string;
    beneficiary?: {
      name: string;
      address: string;
    };
    routing?: {
      ach?: {
        routingNumber: string;
        accountNumber: string;
      };
      wire?: {
        routingNumber: string;
        accountNumber: string;
      };
      rtp?: {
        routingNumber: string;
        accountNumber: string;
      };
    };
    reference?: string;
    depositBy?: string;
    instruction?: string;
  };

  // Micro deposits tracking (HiFi Bridge)
  microDeposits?: {
    count: number;
    data: Array<{
      createdAt: string;
      currency: string;
      amount: number;
      sourceBankInfo?: {
        bankName?: string;
        senderName?: string;
        routingNumber?: string;
        accountNumber?: string;
        accountType?: string;
        fedBatchId?: string;
        imad?: string;
        omad?: string;
        traceNumber?: string;
        bankAddress?: string;
        description?: string;
        paymentRail?: string;
      };
    }>;
  };

  // Settlement rule (HiFi Bridge)
  settlementRuleId?: string | null;

  // Balance information
  balance?: {
    available?: number;
    current?: number;
    currency?: string;
  };

  // Metadata
  customerId?: string; // Brail customer ID
  isActive?: boolean;
  isDeleted?: boolean;

  // Timestamps
  createdAt: string;
  updatedAt?: string;

  // Raw provider response
  raw?: any;
}

export interface UnifiedVirtualAccountTransaction {
  id: string;
  provider: IntegrationProvider;
  workspaceId: string;

  // Related entities
  integrationUserId?: string;
  integrationAccountId?: string;
  integrationCardId?: string;
  virtualAccountId?: string;

  // Provider identification
  providerTransactionId: string;

  // Transaction classification
  transactionType: IntegrationTransactionType;
  transactionCategory: IntegrationTransactionCategory;
  transactionMethod?: IntegrationTransactionMethod;

  // Status
  status: IntegrationTransactionStatus;

  // Amount details
  amount: number;
  currency: string;
  fee?: number;
  netAmount?: number;

  // Exchange/conversion details
  sourceAmount?: number;
  sourceCurrency?: string;
  destinationAmount?: number;
  destinationCurrency?: string;
  exchangeRate?: number;

  // Transaction parties
  sender?: {
    name?: string;
    accountNumber?: string;
    accountName?: string;
    bankCode?: string;
    bankName?: string;
    email?: string;
    phone?: string;
  };

  recipient?: {
    name?: string;
    accountNumber?: string;
    accountName?: string;
    bankCode?: string;
    bankName?: string;
    email?: string;
    phone?: string;
  };

  // Transaction details
  description?: string;
  reference?: string;
  externalReference?: string;
  narration?: string;

  // Card transaction specific fields
  cardDetails?: {
    cardId?: string;
    last4Digits?: string;
    merchant?: string;
    merchantCategory?: string;
    merchantCity?: string;
    merchantCountry?: string;
    authorizationCode?: string;
  };

  // Payout/Beneficiary specific fields
  beneficiaryId?: string;
  payoutDestinationId?: string;

  // Wallet specific fields
  walletDetails?: {
    chain?: string;
    walletAddress?: string;
    transactionHash?: string;
    blockNumber?: string;
  };

  // Location and metadata
  country?: string;
  ipAddress?: string;
  userAgent?: string;

  // Provider-specific data
  providerData?: {
    createdAt?: string;
    updatedAt?: string;
    completedAt?: string;
    failedAt?: string;
    accountId?: string;
    personId?: string;
    businessId?: string;
    customerId?: string;
    [key: string]: any;
  };

  // Reconciliation
  isReconciled?: boolean;
  reconciledAt?: string;

  // Timestamps
  initiatedAt?: string;
  completedAt?: string;
  failedAt?: string;
  createdAt: string;
  updatedAt?: string;

  // Raw provider response
  raw?: any;
}

export interface UnifiedTransaction {
  id: string;
  provider?: IntegrationProvider | ProviderType | ProviderTypeString | string;
  workspaceId?: string;

  // Related entities
  integrationUserId?: string;
  integrationAccountId?: string;
  integrationCardId?: string;

  // Provider identification
  providerTransactionId?: string;

  // Transaction classification
  transactionType?: IntegrationTransactionType | TransactionType | string;
  transactionCategory?: IntegrationTransactionCategory | string;
  transactionMethod?: IntegrationTransactionMethod | string;

  // Status
  status?: IntegrationTransactionStatus | TransactionStatus | string;

  // Amount details
  amount?: number;
  currency?: string;
  fee?: number;
  netAmount?: number;

  // Parties
  sender?: any;
  recipient?: any;

  // Descriptions & references
  description?: string;
  reference?: string;

  // Timing
  initiatedAt?: string;
  completedAt?: string;
  createdAt?: string;
  updatedAt?: string;

  // Provider-specific payloads
  providerData?: Record<string, any> | any;
  raw?: any;
}

export interface WithdrawFromCardInput {
  cardId: string;

  amount: number;

  currency?: string;

  destination?: {
    type?: 'bank_account' | 'card' | 'wallet' | 'external' | string;
    accountNumber?: string;
    accountName?: string;
    bankCode?: string;
    routingNumber?: string;
    swift?: string;
    country?: string;
    providerDestinationId?: string;
    walletAddress?: string;
    chain?: string;
  };

  beneficiaryId?: string;

  reference?: string;
  description?: string;

  idempotencyKey?: string;

  pin?: string;

  metadata?: Record<string, any>;

  source?: 'balance' | 'funding' | string;

  allowPartial?: boolean;
}

export interface UpdateCardSecureSettingsInput {
  // Security settings for card transactions
  atmWithdrawal?: boolean;
  onlinePayment?: boolean;
  contactless?: boolean;
  posPayment?: boolean;
  foreignTransaction?: boolean;

  // Additional security options
  pinEnabled?: boolean;

  // Metadata
  metadata?: Record<string, any>;
}

export interface RegisterVirtualCardUserInput {
  // User identification
  customerEmail: string;
  firstName: string;
  lastName: string;
  phoneNumber: string;
  dateOfBirth?: string; // Optional, required only for Ghanaian customers

  // Identity verification
  idNumber: string;
  idType: string;
  bvn: string; // Bank Verification Number
  userPhoto: string; // URL or base64 encoded image

  // Address information
  line1: string;
  houseName: string;
  city: string;
  state: string;
  zipCode: string;
}

export interface UnifiedCardUser {
  id: string;
  provider: ProviderTypeString;

  // User information
  customerEmail: string;
  firstName: string;
  lastName: string;
  phoneNumber: string;
  dateOfBirth?: string;

  // Identity information
  idNumber: string;
  idType: string;
  bvn?: string;
  userPhoto?: string;

  // Address
  address?: {
    line1: string;
    houseName?: string;
    city: string;
    state: string;
    zipCode: string;
  };

  // Status
  status: 'active' | 'inactive' | 'pending';

  // Timestamps
  createdAt: string;
  updatedAt?: string;

  // Raw provider response
  raw?: any;
}
