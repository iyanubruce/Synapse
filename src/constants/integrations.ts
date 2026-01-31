// Provider types
export enum IntegrationProvider {
  HifiBridge = 'hifi-bridge',
  Brails = 'brails',
  Graph = 'graph'
}

// User types
export enum IntegrationUserType {
  Individual = 'individual',
  Business = 'business',
  CardUser = 'card_user'
}

// KYC Status
export enum IntegrationKycStatus {
  Inactive = 'inactive',
  Created = 'created',
  Pending = 'pending',
  Incomplete = 'incomplete',
  RfiPending = 'rfi_pending',
  Active = 'active',
  Rejected = 'rejected',
  ContactSupport = 'contact_support'
}

// KYC Level
export enum IntegrationKycLevel {
  Preliminary = 'preliminary',
  Basic = 'basic',
  Primary = 'primary',
  Secondary = 'secondary'
}

// Account types
export enum IntegrationAccountType {
  Bank = 'bank',
  Virtual = 'virtual',
  Wallet = 'wallet',
  PayoutDestination = 'payout_destination'
}

// Account status
export enum IntegrationAccountStatus {
  Active = 'active',
  Inactive = 'inactive',
  Pending = 'pending',
  Suspended = 'suspended',
  Closed = 'closed',
  Verified = 'verified',
  Unverified = 'unverified'
}

// Card types
export enum IntegrationCardType {
  Virtual = 'virtual',
  Physical = 'physical'
}

// Card status
export enum IntegrationCardStatus {
  Active = 'active',
  Inactive = 'inactive',
  Failed = 'failed',
  Frozen = 'frozen',
  Suspended = 'suspended',
  Terminated = 'terminated',
  Closed = 'closed',
  Pending = 'pending'
}

// Transaction types
export enum IntegrationTransactionType {
  Credit = 'credit',
  Debit = 'debit'
}

// Transaction categories
export enum IntegrationTransactionCategory {
  Payout = 'payout',
  Deposit = 'deposit',
  Withdrawal = 'withdrawal',
  Offramp = 'offramp',
  Transfer = 'transfer',
  CardTransaction = 'card_transaction',
  Onramp = 'onramp',
  Topup = 'topup',
  Refund = 'refund',
  Swap = 'swap',
  BridgingRequest = 'bridging_request',
  CryptoTransfer = 'crypto_transfer',
  BatchCryptoTransfer = 'batch_crypto_transfer',
  Collection = 'collection',
  Fee = 'fee',
  Other = 'other'
}

// Transaction methods
export enum IntegrationTransactionMethod {
  BankTransfer = 'bank_transfer',
  Card = 'card',
  Wallet = 'wallet',
  MobileMoney = 'mobile_money',
  VirtualAccount = 'virtual_account',
  Cash = 'cash'
}

// Transaction status
export enum IntegrationTransactionStatus {
  Pending = 'pending',
  Completed = 'completed',
  Failed = 'failed',
  Cancelled = 'cancelled',
  Processing = 'processing',
  InProgress = 'in_progress',
  Rejected = 'rejected',
  Refunded = 'refunded'
}

// Webhook event status
export enum IntegrationWebhookEventStatus {
  Pending = 'pending',
  Processing = 'processing',
  Processed = 'processed',
  Failed = 'failed',
  Ignored = 'ignored',
  Duplicate = 'duplicate'
}

// Webhook event categories
export enum IntegrationWebhookEventCategory {
  User = 'user',
  Account = 'account',
  Card = 'card',
  Transaction = 'transaction',
  Kyc = 'kyc',
  Payout = 'payout',
  Deposit = 'deposit',
  Other = 'other'
}

// KYC Document types
export enum IntegrationKycDocumentType {
  Passport = 'passport',
  DriversLicense = 'drivers_license',
  IdCard = 'id_card',
  ProofOfAddress = 'proof_of_address',
  BusinessRegistration = 'business_registration',
  IncorporationCert = 'incorporation_cert',
  TaxDocument = 'tax_document',
  Selfie = 'selfie',
  Other = 'other'
}

// KYC Document sub-types
export enum IntegrationKycDocumentSubType {
  Front = 'front',
  Back = 'back',
  Single = 'single'
}

// KYC Document categories
export enum IntegrationKycDocumentCategory {
  Identity = 'identity',
  Address = 'address',
  Business = 'business',
  Financial = 'financial',
  Other = 'other'
}

// KYC Document status
export enum IntegrationKycDocumentStatus {
  Pending = 'pending',
  Submitted = 'submitted',
  UnderReview = 'under_review',
  Approved = 'approved',
  Rejected = 'rejected',
  Expired = 'expired',
  RequiresUpdate = 'requires_update'
}

// KYC Document entity types
export enum IntegrationKycDocumentEntityType {
  Person = 'person',
  Business = 'business',
  Ubo = 'ubo'
}

// Beneficial Owner ownership types
export enum IntegrationBeneficialOwnerOwnershipType {
  Direct = 'direct',
  Indirect = 'indirect',
  Beneficial = 'beneficial'
}

// Beneficial Owner verification status
export enum IntegrationBeneficialOwnerVerificationStatus {
  Pending = 'pending',
  Verified = 'verified',
  Rejected = 'rejected',
  RequiresUpdate = 'requires_update'
}

// Payout destination types
export enum IntegrationPayoutDestinationType {
  BankAccount = 'bank_account',
  MobileMoney = 'mobile_money',
  Wallet = 'wallet',
  Card = 'card'
}

// Payout destination status
export enum IntegrationPayoutDestinationStatus {
  Pending = 'pending',
  Active = 'active',
  Verified = 'verified',
  Suspended = 'suspended',
  Rejected = 'rejected'
}

// Exchange rate types
export enum IntegrationExchangeRateType {
  Buy = 'buy',
  Sell = 'sell',
  Mid = 'mid',
  Spot = 'spot'
}

// Provider config environment
export enum IntegrationProviderEnvironment {
  Test = 'test',
  Sandbox = 'sandbox',
  Production = 'production'
}

// Account status detailed (for alternative status representation)
export enum IntegrationAccountStatusDetailed {
  Active = 'active',
  Inactive = 'inactive',
  Pending = 'pending',
  Suspended = 'suspended',
  Closed = 'closed',
  Verified = 'verified',
  Unverified = 'unverified',
  Failed = 'failed',
  Deactivated = 'deactivated'
}

// Conversion types
export enum IntegrationConversionType {
  Swap = 'swap',
  Exchange = 'exchange',
  Conversion = 'conversion'
}

// Conversion status
export enum IntegrationConversionStatus {
  Pending = 'pending',
  Quoted = 'quoted',
  Processing = 'processing',
  Completed = 'completed',
  Failed = 'failed',
  Cancelled = 'cancelled',
  Expired = 'expired'
}

// Conversion rate types
export enum IntegrationConversionRateType {
  Fixed = 'fixed',
  Floating = 'floating'
}

// Conversion initiated by
export enum IntegrationConversionInitiatedBy {
  User = 'user',
  System = 'system',
  Auto = 'auto'
}

// Conversion execution methods
export enum IntegrationConversionExecutionMethod {
  Instant = 'instant',
  Standard = 'standard',
  Economy = 'economy'
}

// Holder types (used across multiple models)
export enum IntegrationHolderType {
  Individual = 'individual',
  Business = 'business'
}
