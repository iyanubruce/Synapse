// Enums for type safety
export enum HifiBridgeUserType {
  Individual = 'individual',
  Business = 'business'
}

export enum HifiBridgeChain {
  Polygon = 'POLYGON',
  Ethereum = 'ETHEREUM',
  Solana = 'SOLANA',
  Base = 'BASE'
}

export enum HifiBridgeCurrency {
  Usdc = 'usdc',
  Usdt = 'usdt',
  UsdHifi = 'usdHifi'
}

export enum HifiBridgeGender {
  Male = 'M',
  Female = 'F'
}

export enum HifiBridgeGovIdType {
  Passport = 'PASSPORT',
  IdCard = 'ID_CARD',
  Drivers = 'DRIVERS',
  Nin = 'NIN'
}

export enum HifiBridgeProofOfAddressType {
  UtilityBill = 'UTILITY_BILL',
  BankStatement = 'BANK_STATEMENT',
  RentalAgreement = 'RENTAL_AGREEMENT',
  TaxDocument = 'TAX_DOCUMENT'
}

export enum HifiBridgeUboRole {
  Ubo = 'UBO',
  Director = 'DIRECTOR',
  Representative = 'REPRESENTATIVE',
  Shareholder = 'SHAREHOLDER'
}

export enum HifiBridgeEmploymentStatus {
  Employed = 'employed',
  Homemaker = 'homemaker',
  Retired = 'retired',
  SelfEmployed = 'self_employed',
  Student = 'student',
  Unemployed = 'unemployed'
}

export enum HifiBridgeExpectedMonthlyPayments {
  Range0_4999 = '0_4999',
  Range5000_9999 = '5000_9999',
  Range10000_49999 = '10000_49999',
  Range50000Plus = '50000_plus'
}

export enum HifiBridgeEstimatedAnnualRevenue {
  Range0_99999 = '0_99999',
  Range100000_999999 = '100000_999999',
  Range1000000_9999999 = '1000000_9999999',
  Range10000000_49999999 = '10000000_49999999',
  Range50000000_249999999 = '50000000_249999999',
  Range250000000Plus = '250000000_plus'
}

export enum HifiBridgeReviewAnswer {
  Approved = 'APPROVED',
  Declined = 'DECLINED'
}

export enum HifiBridgeReviewRejectType {
  Final = 'FINAL',
  Retry = 'RETRY'
}

export enum HifiBridgeTokenStandard {
  Erc20 = 'ERC20',
  Erc721 = 'ERC721',
  Erc1155 = 'ERC1155'
}

export enum HifiBridgeWalletType {
  Individual = 'INDIVIDUAL',
  Business = 'BUSINESS'
}

export enum HifiBridgeTransactionStatus {
  Completed = 'COMPLETED',
  Confirmed = 'CONFIRMED'
}

export enum HifiBridgeAccountHolderType {
  Individual = 'individual',
  Business = 'business'
}

export enum HifiBridgeRail {
  Onramp = 'onramp',
  Offramp = 'offramp'
}

export enum HifiBridgeAccountType {
  Us = 'us',
  Brazil = 'brazil',
  Colombia = 'colombia',
  Argentina = 'argentina',
  Mexico = 'mexico',
  Africa = 'africa',
  BrazilGlobalNetwork = 'brazilGlobalNetwork',
  NigeriaGlobalNetwork = 'nigeriaGlobalNetwork',
  MexicoGlobalNetwork = 'mexicoGlobalNetwork',
  HongKongGlobalNetwork = 'hongKongGlobalNetwork',
  ChinaGlobalNetwork = 'chinaGlobalNetwork'
}

export enum HifiBridgeTransferType {
  Ach = 'ach',
  Wire = 'wire'
}

export enum HifiBridgeBankAccountType {
  Checking = 'Checking',
  Savings = 'Savings'
}

export enum HifiBridgeColombiaAccountType {
  Checking = 'checking',
  Savings = 'savings'
}

export enum HifiBridgeArgentinaAccountType {
  Cvu = 'CVU',
  Cbu = 'CBU',
  Alias = 'ALIAS'
}

export enum HifiBridgeSpeiProtocol {
  Clabe = 'clabe',
  Debitcard = 'debitcard',
  Phonenum = 'phonenum'
}

export enum HifiBridgeAfricaAccountType {
  Momo = 'momo',
  Bank = 'bank'
}

export enum HifiBridgeVirtualAccountStatus {
  Activated = 'activated',
  Deactivated = 'deactivated'
}

export enum HifiBridgePaymentRail {
  Ach = 'ach',
  Wire = 'wire',
  Rtp = 'rtp',
  Swift = 'swift'
}

export enum HifiBridgeOfframpStatus {
  NotInitiated = 'NOT_INITIATED',
  Created = 'CREATED',
  OpenQuote = 'OPEN_QUOTE',
  CryptoInitiated = 'CRYPTO_INITIATED',
  AwaitingFunds = 'AWAITING_FUNDS',
  CryptoPending = 'CRYPTO_PENDING',
  CryptoProcessed = 'CRYPTO_PROCESSED',
  FiatInitiated = 'FIAT_INITIATED',
  FiatPending = 'FIAT_PENDING',
  Completed = 'COMPLETED',
  FiatFailed = 'FIAT_FAILED',
  CryptoReturned = 'CRYPTO_RETURNED',
  CryptoFailed = 'CRYPTO_FAILED',
  QuoteFailed = 'QUOTE_FAILED',
  InReview = 'IN_REVIEW'
}

export enum HifiBridgeApprovalVote {
  Approve = 'APPROVE',
  Reject = 'REJECT'
}

export enum HifiBridgeSwapStatus {
  Pending = 'PENDING',
  Completed = 'COMPLETED',
  Failed = 'FAILED',
  Cancelled = 'CANCELLED'
}

export enum HifiBridgeTransferApprovalStatus {
  Pending = 'PENDING',
  Approved = 'APPROVED',
  Rejected = 'REJECTED',
  Expired = 'EXPIRED'
}

export enum HifiBridgeTransferApprovalType {
  WalletTransfer = 'WALLET.TRANSFER',
  WalletTransferBatch = 'WALLET.TRANSFER.BATCH',
  WalletBridge = 'WALLET.BRIDGE'
}

export enum HifiBridgeFeeType {
  Percentage = 'PERCENTAGE',
  Flat = 'FLAT',
  Fixed = 'FIXED',
  Fix = 'FIX',
  Percent = 'PERCENT'
}

export enum HifiBridgeFeeCalculationModel {
  Fixed = 'FIXED',
  Tiered = 'TIERED'
}

export enum HifiBridgeSwiftCharges {
  Sha = 'sha',
  Our = 'our'
}

export enum HifiBridgeBusinessType {
  Cooperative = 'cooperative',
  SCorporation = 's_corporation',
  BCorporation = 'b_corporation',
  CCorporation = 'c_corporation',
  CloseCorporation = 'close_corporation',
  NonprofitCorporation = 'nonprofit_corporation',
  GeneralPartnership = 'general_partnership',
  LimitedPartnership = 'limited_partnership',
  LimitedLiabilityCompany = 'limited_liability_company',
  Other = 'other',
  SoleProprietorship = 'sole_proprietorship',
  Trust = 'trust'
}

export enum HifiBridgeTaxIdType {
  Ein = 'EIN',
  Ssn = 'SSN',
  Vat = 'VAT',
  Tin = 'TIN',
  Utr = 'UTR'
}

export enum HifiBridgeCertificateType {
  Acra = 'ACRA',
  Gst = 'GST',
  Msme = 'MSME',
  CertificateOfRegistration = 'CERTIFICATE_OF_REGISTRATION'
}

export interface WalletAddressObject {
  address: string;
}

export interface IndividualUserV2Object {
  id: string;
  createdAt: string;
  type: string;
  email: string;
  name: string;
  wallets: {
    INDIVIDUAL: {
      ETHEREUM: WalletAddressObject;
      POLYGON: WalletAddressObject;
    };
  };
}

export interface BusinessUserV2Object {
  id: string;
  createdAt: string;
  type: string;
  email: string;
  name: string;
  wallets: {
    INDIVIDUAL: {
      ETHEREUM: WalletAddressObject;
      POLYGON: WalletAddressObject;
    };
  };
}

export interface ListAllUsersRequestData {
  type?: 'individual' | 'business' | HifiBridgeUserType;
  firstName?: string;
  lastName?: string;
  businessName?: string;
  email?: string;
  limit?: string;
  createdBefore?: string;
  createdAfter?: string;
}

export interface ListAllUsersResponseData {
  count: number;
  users: (IndividualUserV2Object | BusinessUserV2Object)[];
  nextCursor?: string;
}

export interface ListAllUsersData {
  (data?: ListAllUsersRequestData): Promise<ListAllUsersResponseData>;
}

export interface RetrieveUserData {
  (userId: string): Promise<IndividualUserV2Object | BusinessUserV2Object>;
}

export interface Address {
  addressLine1: string;
  addressLine2?: string;
  city: string;
  stateProvinceRegion: string;
  postalCode: string;
  country: string;
}

export interface UltimateBeneficialOwnerV2 {
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  hasControl: boolean;
  isSigner: boolean;
}

export interface IndividualUserV2Create {
  requestId?: string;
  type: 'individual' | HifiBridgeUserType.Individual;
  chains?: (HifiBridgeChain | 'POLYGON' | 'ETHEREUM' | 'SOLANA' | 'BASE')[];
  firstName: string;
  lastName: string;
  email: string;
  dateOfBirth: string;
  address?: Address;
  ipAddress?: string;
  signedAgreementId: string;
}

export interface BusinessUserV2Create {
  requestId?: string;
  type: 'business' | HifiBridgeUserType.Business;
  businessName: string;
  chains?: (HifiBridgeChain | 'POLYGON' | 'ETHEREUM' | 'SOLANA' | 'BASE')[];
  email: string;
  address?: Address;
  ipAddress?: string;
  ultimateBeneficialOwners: UltimateBeneficialOwnerV2[];
  signedAgreementId: string;
}

export interface CreateUserData {
  (data: IndividualUserV2Create | BusinessUserV2Create): Promise<IndividualUserV2Object | BusinessUserV2Object>;
}

export interface IndividualUserV2Update {
  type: 'individual' | HifiBridgeUserType.Individual;
  firstName?: string;
  lastName?: string;
  email?: string;
  dateOfBirth?: string;
  address?: Address;
  ipAddress?: string;
  signedAgreementId?: string;
}

export interface BusinessUserV2Update {
  type: 'business' | HifiBridgeUserType.Business;
  businessName?: string;
  email?: string;
  address?: Address;
  ipAddress?: string;
  ultimateBeneficialOwners?: UltimateBeneficialOwnerV2[];
  signedAgreementId?: string;
}

export interface UpdateUserData {
  (userId: string, data: IndividualUserV2Update | BusinessUserV2Update): Promise<IndividualUserV2Object | BusinessUserV2Object>;
}

export interface ToSLinkRecordStatusObject {
  id: string;
  createdAt: string;
  expiredAt: string;
  signed: boolean;
  sessionToken: string;
}

export interface RetrieveTosLinkStatusData {
  (signedAgreementId: string): Promise<ToSLinkRecordStatusObject>;
}

export interface ToSLink {
  idempotencyKey: string;
  templateId?: string;
  redirectUrl?: string;
}

export interface ToSLinkObject {
  url: string;
  signedAgreementId: string;
}

export interface GenerateTosLinkData {
  (data: ToSLink): Promise<ToSLinkObject>;
}

// KYC
export type RailsEnum = 'USD' | 'SOUTH_AMERICA_STANDARD' | 'AFRICA_GENERAL' | 'AFRICA_NIGERIA' | 'GLOBAL_NETWORK';

export type KycStatusEnum =
  | 'INACTIVE'
  | 'CREATED'
  | 'PENDING'
  | 'INCOMPLETE'
  | 'RFI_PENDING'
  | 'ACTIVE'
  | 'REJECTED'
  | 'CONTACT_SUPPORT';

export interface KycUserObject {
  id: string;
  type: 'individual' | 'business' | HifiBridgeUserType;
  name: string;
  email: string;
}

export interface KycStatusObject {
  user: KycUserObject;
  rails: RailsEnum;
  createdAt: string;
  updatedAt: string;
  status: KycStatusEnum;
}

export interface ListAllKycStatusesRequestData {
  userId?: string;
  userName?: string;
  userEmail?: string;
  rails?: RailsEnum;
  status?: KycStatusEnum[];
  limit?: string;
  createdBefore?: string;
  createdAfter?: string;
}

export interface ListAllKycStatusesData {
  (data?: ListAllKycStatusesRequestData): Promise<KycStatusObject[]>;
}

export interface SofEuKycQuestionnaire {
  actingAsIntermediary?: boolean;
  employmentStatus?: 'employed' | 'homemaker' | 'retired' | 'self_employed' | 'student' | 'unemployed';
  expectedMonthlyPayments?: '0_4999' | '5000_9999' | '10000_49999' | '50000_plus';
  mostRecentOccupation?: string;
  primaryPurpose?:
    | 'charitable_donations'
    | 'ecommerce_retail_payments'
    | 'investment_purposes'
    | 'operating_a_company'
    | 'payments_to_friends_or_family_abroad'
    | 'personal_or_living_expenses'
    | 'protect_wealth'
    | 'purchase_goods_and_services'
    | 'receive_payment_for_freelancing'
    | 'receive_salary'
    | 'other';
  primaryPurposeOther?: string;
  sourceOfFunds?:
    | 'company_funds'
    | 'ecommerce_reseller'
    | 'gambling_proceeds'
    | 'gifts'
    | 'government_benefits'
    | 'inheritance'
    | 'investments_loans'
    | 'pension_retirement'
    | 'salary'
    | 'sale_of_assets_real_estate'
    | 'savings'
    | 'someone_elses_funds';
}

export interface SofEuKybQuestionnaire {
  estimatedAnnualRevenueUsd?:
    | '0_99999'
    | '100000_999999'
    | '1000000_9999999'
    | '10000000_49999999'
    | '50000000_249999999'
    | '250000000_plus';
  expectedMonthlyPaymentsUsd?: string;
  operatesInProhibitedCountries?: boolean;
  primaryPurpose?:
    | 'charitable_donations'
    | 'ecommerce_retail_payments'
    | 'investment_purposes'
    | 'other'
    | 'payments_to_friends_or_family_abroad'
    | 'payroll'
    | 'personal_or_living_expenses'
    | 'protect_wealth'
    | 'purchase_goods_and_services'
    | 'receive_payments_for_goods_and_services'
    | 'tax_optimization'
    | 'third_party_money_transmission'
    | 'treasury_management';
  primaryPurposeOther?: string;
  highRiskActivities?: (
    | 'none_of_the_above'
    | 'adult_entertainment'
    | 'gambling'
    | 'hold_client_funds'
    | 'investment_services'
    | 'lending_banking'
    | 'marijuana_or_related_services'
    | 'money_services'
    | 'operate_foreign_exchange_virtual_currencies_brokerage_otc'
    | 'safe_deposit_box_rentals'
    | 'third_party_payment_processing'
    | 'weapons_firearms_and_explosives'
  )[];
  sourceOfFunds?:
    | 'business_loans'
    | 'grants'
    | 'inter_company_funds'
    | 'investment_proceeds'
    | 'legal_settlement'
    | 'owners_capital'
    | 'pension_retirement'
    | 'sale_of_assets'
    | 'sales_of_goods_and_services'
    | 'tax_refund'
    | 'third_party_funds'
    | 'treasury_reserves';
  sourceOfFundsDescription?: string;
  transmitsCustomerFunds?: boolean;
  transmitsCustomerFundsDescription?: string;
  customerFundsDescription?: string;
  conductsMoneyServices?: boolean;
}

export interface DocumentObject {
  id: string;
  type?: string;
  subType?: string;
  issuedCountry?: string;
  issuedDate?: string;
  expiryDate?: string;
  number?: string;
  description?: string;
  url?: string;
  fileId?: string;
  uboId?: string;
}

export interface UboObject {
  id: string;
  role?: string;
  roles?: ('UBO' | 'DIRECTOR' | 'REPRESENTATIVE' | 'SHAREHOLDER')[];
  businessTitle?: string;
  firstName?: string;
  firstNameLocal?: string;
  middleName?: string;
  middleNameLocal?: string;
  lastName?: string;
  lastNameLocal?: string;
  nationality?: string;
  email?: string;
  phone?: string;
  address?: Address;
  dateOfBirth?: string;
  countryOfBirth?: string;
  stateOfBirth?: string;
  placeOfBirth?: string;
  gender?: 'M' | 'F';
  taxIdentificationNumber?: string;
  taxResidenceCountry?: string;
  govIdType?: 'PASSPORT' | 'ID_CARD' | 'DRIVERS';
  govIdCountry?: string;
  govIdNumber?: string;
  govIdFrontUrl?: string;
  govIdBackUrl?: string;
  govIdIssuanceDate?: string;
  govIdExpirationDate?: string;
  govIdIssuanceAuthority?: string;
  proofOfAddressType?: 'UTILITY_BILL' | 'BANK_STATEMENT' | 'RENTAL_AGREEMENT' | 'TAX_DOCUMENT';
  proofOfAddressUrl?: string;
  authLetterUrl?: string;
  shareProportion?: number;
  hasOwnership?: boolean;
  hasControl?: boolean;
  isSigner?: boolean;
  relationshipEstablishedAt?: string;
  supplementaryInfo?: string;
  supplementaryUrl?: string;
  documents?: DocumentObject[];
}

export interface KycIndividualInfo {
  type: 'individual' | HifiBridgeUserType.Individual;
  firstName?: string;
  firstNameLocal?: string;
  middleName?: string;
  middleNameLocal?: string;
  lastName?: string;
  lastNameLocal?: string;
  nationality?: string;
  email?: string;
  phone?: string;
  address?: Address;
  dateOfBirth?: string;
  countryOfBirth?: string;
  stateOfBirth?: string;
  placeOfBirth?: string;
  gender?: string;
  country?: string;
  taxIdentificationNumber?: string;
  taxResidenceCountry?: string;
  govIdType?: string;
  govIdFrontUrl?: string;
  govIdBackUrl?: string;
  govIdCountry?: string;
  govIdNumber?: string;
  govIdIssuanceDate?: string;
  govIdExpirationDate?: string;
  govIdIssuanceAuthority?: string;
  govIdHandHoldUrl?: string;
  proofOfAddressType?: string;
  proofOfAddressUrl?: string;
  sofEuQuestionnaire?: SofEuKycQuestionnaire;
  ipAddress?: string;
  idType?: string;
  idNumber?: string;
  additionalIdType?: string;
  additionalIdNumber?: string;
  purpose?: string;
  productServiceCategory?: string;
  supplementaryInfo?: string;
  supplementaryUrl?: string;
  documents?: DocumentObject[];
}

export interface KycBusinessInfo {
  type: 'business' | HifiBridgeUserType.Business;
  businessName?: string;
  businessNameLocal?: string;
  alternativeNames?: string[];
  businessDescription?: string;
  email?: string;
  phone?: string;
  sourceOfFunds?: string;
  businessType?: string;
  businessIndustry?: string;
  website?: string;
  address?: Address;
  registeredAddress?: Address;
  postalAddress?: Address;
  taxIdentificationNumberType?: string;
  taxIdentificationNumber?: string;
  leiNumber?: string;
  daoStatus?: boolean;
  transmitsCustomerFunds?: boolean;
  formationDate?: string;
  ipAddress?: string;
  formationDocUrl?: string;
  proofOfOwnershipUrl?: string;
  certificateOfRegistrationDocType?: 'ACRA' | 'GST' | 'MSME' | 'CERTIFICATE_OF_REGISTRATION';
  certificateOfRegistrationDocUrl?: string;
  certificateNumber?: string;
  businessRegistrationDocUrl?: string;
  registrationNumber?: string;
  licenseExpirationDate?: string;
  certificateOfIncorporationDocUrl?: string;
  incorporationNumber?: string;
  incorporationDate?: string;
  incorporationCountry?: string;
  incorporationState?: string;
  controlScheme?: string;
  shareStructureUrl?: string;
  constitutionOrAnnualReportUrl?: string;
  articlesOfAssociationUrl?: string;
  uboDeclarationUrl?: string;
  partnershipMinsOfMeetingUrl?: string;
  partnershipDeedUrl?: string;
  certificateOfIncumbencyUrl?: string;
  sourceOfFundsUrl?: string;
  organizationStructureUrl?: string;
  flowOfFundsUrl?: string;
  purpose?: string;
  productServiceCategory?: string;
  tradeName?: string;
  exportCountry?: string;
  tradeType?: string;
  sofEuQuestionnaire?: SofEuKybQuestionnaire;
  supplementaryInfo?: string;
  supplementaryUrl?: string;
  documents?: DocumentObject[];
}

export interface RetrieveKycInfoResponse {
  userId: string;
  kycInfo: KycIndividualInfo | KycBusinessInfo;
}

export interface RetrieveKycInfoData {
  (userId: string): Promise<RetrieveKycInfoResponse>;
}

export interface ReviewResultObject {
  reviewAnswer?: 'APPROVED' | 'DECLINED' | HifiBridgeReviewAnswer;
  reviewRejectType?: 'FINAL' | 'RETRY' | HifiBridgeReviewRejectType;
  rejectReasons?: string[];
  comment?: string;
}

export interface VerificationStatusObject {
  reviewResult?: ReviewResultObject;
}

export interface DocumentVerificationStatusObject {
  reviewResult?: ReviewResultObject;
  details?: {
    id: string;
    type: string;
    subType: string;
    reviewResult?: ReviewResultObject;
  }[];
}

export interface ReviewDetailsIndividualObject {
  personalInfo?: VerificationStatusObject;
  identity?: DocumentVerificationStatusObject;
  proofOfAddress?: DocumentVerificationStatusObject;
  questionnaire?: VerificationStatusObject;
}

export interface ReviewDetailsBusinessObject {
  companyInfo?: VerificationStatusObject;
  companyDocuments?: DocumentVerificationStatusObject;
  questionnaire?: VerificationStatusObject;
  ultimateBeneficialOwners?: {
    reviewResult?: ReviewResultObject;
    details?: {
      id: string;
      status: KycStatusEnum;
      message: string;
      reviewResult?: ReviewResultObject;
      details?: ReviewDetailsIndividualObject;
    }[];
  };
}

export interface UsdRailIndividualKycStatusObject {
  status: KycStatusEnum;
  message: string;
  reviewResult?: ReviewResultObject;
  details?: ReviewDetailsIndividualObject;
}

export interface UsdRailBusinessKycStatusObject {
  status: KycStatusEnum;
  message: string;
  reviewResult?: ReviewResultObject;
  details?: ReviewDetailsBusinessObject;
}

export interface KycRailStatusObject {
  status: KycStatusEnum;
  warnings?: string[];
  message: string;
}

export interface SouthAmericaRailKycStatusObject {
  status: KycStatusEnum;
  warnings?: string[];
  message: string;
  limit?: {
    daily?: number;
    monthly?: number;
    perTransaction?: number;
  };
  onRamp?: {
    brl?: {
      pix?: KycRailStatusObject;
    };
  };
  offRamp?: {
    brl?: {
      pix?: KycRailStatusObject;
    };
    mxn?: {
      spei?: KycRailStatusObject;
    };
    cop?: {
      achCop?: KycRailStatusObject;
    };
    ars?: {
      transfers?: KycRailStatusObject;
    };
  };
}

export interface AfricaGeneralRailKycStatusObject {
  status: KycStatusEnum;
  warnings?: string[];
  message: string;
  onRamp?: {
    kes?: {
      momo?: KycRailStatusObject;
    };
    ghs?: {
      momo?: KycRailStatusObject;
    };
    tzs?: {
      bank?: KycRailStatusObject;
    };
    ugx?: {
      bank?: KycRailStatusObject;
    };
    bwp?: {
      bank?: KycRailStatusObject;
    };
    xaf?: {
      bank?: KycRailStatusObject;
      momo?: KycRailStatusObject;
    };
    mwk?: {
      bank?: KycRailStatusObject;
      momo?: KycRailStatusObject;
    };
    rwf?: {
      bank?: KycRailStatusObject;
    };
    zmw?: {
      bank?: KycRailStatusObject;
      momo?: KycRailStatusObject;
    };
    xof?: {
      momo?: KycRailStatusObject;
    };
  };
  offRamp?: {
    kes?: {
      bank?: KycRailStatusObject;
      momo?: KycRailStatusObject;
    };
    zar?: {
      bank?: KycRailStatusObject;
    };
    ghs?: {
      momo?: KycRailStatusObject;
    };
    tzs?: {
      momo?: KycRailStatusObject;
    };
    ugx?: {
      momo?: KycRailStatusObject;
    };
    bwp?: {
      momo?: KycRailStatusObject;
    };
    xaf?: {
      momo?: KycRailStatusObject;
    };
    mwk?: {
      momo?: KycRailStatusObject;
    };
    rwf?: {
      momo?: KycRailStatusObject;
    };
    zmw?: {
      momo?: KycRailStatusObject;
    };
    xof?: {
      momo?: KycRailStatusObject;
    };
  };
}

export interface AfricaNigeriaRailKycStatusObject {
  status: KycStatusEnum;
  warnings?: string[];
  message: string;
  onRamp?: {
    ngn?: {
      bank?: KycRailStatusObject;
    };
  };
  offRamp?: {
    ngn?: {
      bank?: KycRailStatusObject;
    };
  };
}

export interface GlobalNetworkRailKycStatusObject {
  status: KycStatusEnum;
  warnings?: string[];
  message: string;
  onRamp?: Record<string, never>;
  offRamp?: {
    brl?: {
      pix?: KycRailStatusObject;
    };
    hkd?: {
      wire?: KycRailStatusObject;
    };
    mxn?: {
      spei?: KycRailStatusObject;
    };
    ngn?: {
      bank?: KycRailStatusObject;
    };
  };
}

export interface RetrieveKycStatusRequestData {
  rails?: RailsEnum;
}

export interface RetrieveKycStatusData {
  (
    userId: string,
    data?: RetrieveKycStatusRequestData
  ): Promise<
    | UsdRailIndividualKycStatusObject
    | UsdRailBusinessKycStatusObject
    | SouthAmericaRailKycStatusObject
    | AfricaGeneralRailKycStatusObject
    | AfricaNigeriaRailKycStatusObject
    | GlobalNetworkRailKycStatusObject
  >;
}

export interface SofEuQaKycReqOptObject {
  required?: {
    actingAsIntermediary?: string;
    employmentStatus?: string;
    expectedMonthlyPayments?: string;
    mostRecentOccupation?: string;
    primaryPurpose?: string;
    sourceOfFunds?: string;
  };
  optional?: {
    primaryPurposeOther?: string;
  };
}

export interface SofEuQaKybReqOptObject {
  required?: {
    primaryPurpose?: string;
    sourceOfFunds?: string;
    transmitsCustomerFunds?: string;
    conductsMoneyServices?: string;
    highRiskActivities?: string;
    estimatedAnnualRevenueUsd?: string;
    expectedMonthlyPaymentsUsd?: string;
    customerFundsDescription?: string;
  };
  optional?: {
    operatesInProhibitedCountries?: string;
    primaryPurposeOther?: string;
    sourceOfFundsDescription?: string;
    transmitsCustomerFundsDescription?: string;
  };
}

export interface AddressReqOptObject {
  required?: {
    addressLine1?: string;
    city?: string;
    stateProvinceRegion?: string;
    postalCode?: string;
    country?: string;
  };
  optional?: {
    addressLine2?: string;
  };
}

export interface DocGroupRequirementObject {
  minCount?: number;
  acceptedDocTypes?: string[];
}

export interface USDRailBusinessDocReqOptObject {
  legalPresence?: DocGroupRequirementObject;
  ownershipStructure?: DocGroupRequirementObject;
  companyDetails?: DocGroupRequirementObject;
  controlStructure?: DocGroupRequirementObject;
}

export interface USDRailIndividualDocReqOptObject {
  identity?: DocGroupRequirementObject;
  proofOfResidence?: DocGroupRequirementObject;
}

export interface USDRailBusinessKYCReqOptObject {
  userId: string;
  rails: RailsEnum;
  type: 'business';
  required?: {
    businessName?: string;
    businessType?: string;
    businessIndustry?: string;
    registrationNumber?: string;
    registeredAddress?: string;
    address?: AddressReqOptObject;
    website?: string;
    incorporationDate?: string;
    email?: string;
    phone?: string;
    taxIdentificationNumber?: string;
    sofEuQuestionnaire?: SofEuQaKybReqOptObject;
    ultimateBeneficialOwners?: {
      required?: {
        roles?: string;
        businessTitle?: string;
        firstName?: string;
        lastName?: string;
        nationality?: string;
        email?: string;
        phone?: string;
        address?: AddressReqOptObject;
        taxIdentificationNumber?: string;
        dateOfBirth?: string;
        shareProportion?: string;
        relationshipEstablishedAt?: string;
        documents?: {
          identity?: DocGroupRequirementObject;
        };
      };
      optional?: {
        middleName?: string;
      };
    }[];
    documents?: USDRailBusinessDocReqOptObject;
  };
  optional?: {
    incorporationCountry?: string;
    incorporationState?: string;
  };
  invalid?: {
    message?: string;
    fields?: {
      registrationNumber?: string;
    };
    documents?: {
      message?: string;
      groups?: {
        controlStructure?: DocGroupRequirementObject;
      };
    };
  };
}

export interface USDRailIndividualKYCReqOptObject {
  userId: string;
  rails: RailsEnum;
  type: 'individual';
  required?: {
    firstName?: string;
    lastName?: string;
    email?: string;
    phone?: string;
    address?: AddressReqOptObject;
    nationality?: string;
    dateOfBirth?: string;
    taxIdentificationNumber?: string;
    documents?: USDRailIndividualDocReqOptObject;
  };
  optional?: {
    sofEuQuestionnaire?: SofEuQaKycReqOptObject;
  };
  invalid?: {
    message?: string;
    fields?: {
      phone?: string;
      nationality?: string;
      taxIdentificationNumber?: string;
    };
    documents?: {
      message?: string;
      groups?: {
        identity?: DocGroupRequirementObject;
      };
    };
  };
}

export interface RetrieveKycRequirementsData {
  (userId: string, rails: RailsEnum): Promise<USDRailIndividualKYCReqOptObject | USDRailBusinessKYCReqOptObject>;
}

export interface DocumentObjectList {
  count: number;
  data: DocumentObject[];
}

export interface ListAllDocumentsData {
  (userId: string): Promise<DocumentObjectList>;
}

export interface RetrieveDocumentData {
  (userId: string, documentId: string): Promise<DocumentObject>;
}

export interface UboObjectList {
  count: number;
  data: UboObject[];
}

export interface ListAllUbosData {
  (userId: string): Promise<UboObjectList>;
}

export interface RetrieveUboData {
  (userId: string, uboId: string): Promise<UboObject>;
}

export interface KycLinkForUserCreation {
  userType: HifiBridgeUserType;
  rails?: RailsEnum[];
  redirectUrl?: string;
  recipientEmail?: string;
  templateId?: string;
}

export interface KycLinkForUnlockingRails {
  userId: string;
  rails: RailsEnum[];
  redirectUrl?: string;
  recipientEmail?: string;
  templateId?: string;
}

export interface KycLinkObject {
  kycLinkUrl: string;
}

export interface GenerateKycLinkData {
  (data: KycLinkForUserCreation | KycLinkForUnlockingRails): Promise<KycLinkObject>;
}

export interface IndividualKycUpdate {
  firstName?: string;
  firstNameLocal?: string;
  middleName?: string;
  middleNameLocal?: string;
  lastName?: string;
  lastNameLocal?: string;
  nationality?: string;
  email?: string;
  phone?: string;
  address?: Address;
  dateOfBirth?: string;
  countryOfBirth?: string;
  stateOfBirth?: string;
  placeOfBirth?: string;
  gender?: 'M' | 'F' | HifiBridgeGender;
  country?: string;
  taxIdentificationNumber?: string;
  taxResidenceCountry?: string;
  ipAddress?: string;
  govIdType?: 'PASSPORT' | 'ID_CARD' | 'DRIVERS' | HifiBridgeGovIdType;
  govIdFrontUrl?: string;
  govIdBackUrl?: string;
  govIdCountry?: string;
  govIdNumber?: string;
  govIdIssuanceDate?: string;
  govIdExpirationDate?: string;
  govIdIssuanceAuthority?: string;
  govIdHandHoldUrl?: string;
  proofOfAddressType?: 'UTILITY_BILL' | 'BANK_STATEMENT' | 'RENTAL_AGREEMENT' | 'TAX_DOCUMENT' | HifiBridgeProofOfAddressType;
  proofOfAddressUrl?: string;
  sofEuQuestionnaire?: SofEuKycQuestionnaire;
  idType?: 'PASSPORT' | 'ID_CARD' | 'DRIVERS' | 'NIN' | HifiBridgeGovIdType;
  idNumber?: string;
  additionalIdType?: string;
  additionalIdNumber?: string;
  purpose?: string[];
  productServiceCategory?: string;
  supplementaryInfo?: string;
  supplementaryUrl?: string;
}

export interface BusinessKycUpdate {
  businessName?: string;
  businessNameLocal?: string;
  alternativeNames?: string[];
  businessDescription?: string;
  businessIndustry?: string;
  businessType?:
    | 'cooperative'
    | 's_corporation'
    | 'b_corporation'
    | 'c_corporation'
    | 'close_corporation'
    | 'nonprofit_corporation'
    | 'general_partnership'
    | 'limited_partnership'
    | 'limited_liability_company'
    | 'other'
    | 'sole_proprietorship'
    | 'trust';
  email?: string;
  phone?: string;
  taxIdentificationNumberType?: 'EIN' | 'SSN' | 'VAT' | 'TIN' | 'UTR';
  taxIdentificationNumber?: string;
  registrationNumber?: string;
  leiNumber?: string;
  formationDate?: string;
  incorporationDate?: string;
  incorporationCountry?: string;
  incorporationState?: string;
  website?: string;
  address?: Address;
  registeredAddress?: Address;
  postalAddress?: Address;
  ipAddress?: string;
  sourceOfFunds?: string;
  transmitsCustomerFunds?: boolean;
  complianceScreeningExplanation?: string;
  daoStatus?: boolean;
  proofOfAddressType?: 'UTILITY_BILL' | 'BANK_STATEMENT' | 'RENTAL_AGREEMENT' | 'TAX_DOCUMENT';
  proofOfAddressUrl?: string;
  formationDocUrl?: string;
  proofOfOwnershipUrl?: string;
  certificateOfRegistrationDocType?: 'ACRA' | 'GST' | 'MSME' | 'CERTIFICATE_OF_REGISTRATION';
  certificateOfRegistrationDocUrl?: string;
  certificateNumber?: string;
  businessRegistrationDocUrl?: string;
  licenseExpirationDate?: string;
  certificateOfIncorporationDocUrl?: string;
  incorporationNumber?: string;
  controlScheme?: string;
  shareStructureUrl?: string;
  constitutionOrAnnualReportUrl?: string;
  articlesOfAssociationUrl?: string;
  uboDeclarationUrl?: string;
  partnershipMinsOfMeetingUrl?: string;
  partnershipDeedUrl?: string;
  certificateOfIncumbencyUrl?: string;
  organizationStructureUrl?: string;
  sourceOfFundsUrl?: string;
  flowOfFundsUrl?: string;
  purpose?: (
    | 'PAY_SUPPLIERS'
    | 'PAY_SERVICE_PROVIDERS'
    | 'GOODS_MERCHANDISE_COMMODITIES'
    | 'FREELANCERS_CONTRACTORS_PAYROLL'
    | 'FINANCIAL_SERVICES_LOANS_INVESTMENTS'
    | 'TAX_REGULATORY_FEES'
    | 'LEGAL_SERVICES'
    | 'OPERATIONAL_EXPENSES'
    | 'SUBSCRIPTIONS'
    | 'TRAVEL_RELATED_EXPENSES'
    | 'INSURANCE'
    | 'ADVERTISING_MARKETING_EXPENSES'
    | 'EQUIPMENT_MACHINERY'
    | 'TECHNOLOGY_SERVICES'
    | 'EDUCATION_RELATED_EXPENSES'
    | 'TREASURY_PAYMENTS'
    | 'FX_SERVICES'
    | 'OTHER'
    | 'ONLINE_MARKETPLACE_TRADING'
    | 'OFFLINE_TRADING'
  )[];
  productServiceCategory?: string;
  tradeName?: string;
  exportCountry?: string;
  tradeType?: string;
  supplementaryInfo?: string;
  supplementaryUrl?: string;
  sofEuQuestionnaire?: SofEuKybQuestionnaire;
  ultimateBeneficialOwners?: UboObject[];
}

export interface UpdateKycData {
  (userId: string, data: IndividualKycUpdate | BusinessKycUpdate): Promise<RetrieveKycInfoResponse>;
}

export interface SubmitKycRequest {
  rails: RailsEnum;
}

export interface UsdRailKycSubmissionObject {
  USD: {
    status: KycStatusEnum;
    message: string;
  };
}

export interface SouthAmericaRailKycSubmissionObject {
  SOUTH_AMERICA_STANDARD: SouthAmericaRailKycStatusObject;
}

export interface AfricaGeneralRailKycSubmissionObject {
  AFRICA_GENERAL: AfricaGeneralRailKycStatusObject;
}

export interface AfricaNigeriaRailKycSubmissionObject {
  AFRICA_NIGERIA: AfricaNigeriaRailKycStatusObject;
}

export interface GlobalNetworkRailKycSubmissionObject {
  GLOBAL_NETWORK: GlobalNetworkRailKycStatusObject;
}

export type SubmitKycResponse =
  | UsdRailKycSubmissionObject
  | SouthAmericaRailKycSubmissionObject
  | AfricaGeneralRailKycSubmissionObject
  | AfricaNigeriaRailKycSubmissionObject
  | GlobalNetworkRailKycSubmissionObject;

export interface SubmitKycData {
  (userId: string, data: SubmitKycRequest): Promise<SubmitKycResponse>;
}

export type DocumentType =
  | 'DRIVERS'
  | 'ID_CARD'
  | 'PASSPORT'
  | 'INCOME_SOURCE'
  | 'INVESTOR_DOC'
  | 'PAYMENT_SOURCE'
  | 'RESIDENCE_PERMIT'
  | 'SELFIE'
  | 'PROOF_OF_ADDRESS'
  | 'AUTH_LETTER'
  | 'OTHER'
  | 'DIRECTORS_REGISTRY'
  | 'GOOD_STANDING_CERT'
  | 'INCORPORATION_ARTICLES'
  | 'INCORPORATION_CERT'
  | 'INCUMBENCY_CERT'
  | 'INFORMATION_STATEMENT'
  | 'POWER_OF_ATTORNEY'
  | 'SHAREHOLDER_REGISTRY'
  | 'STATE_REGISTRY'
  | 'TRUST_AGREEMENT'
  | 'SOURCE_OF_FUNDS'
  | 'FORMATION_CERT'
  | 'REGISTRATION_CERT'
  | 'PROOF_OF_OWNERSHIP'
  | 'CONSTITUTION_OR_ANNUAL_REPORT'
  | 'ARTICLES_OF_ASSOCIATION'
  | 'UBO_DECLARATION'
  | 'PARTNERSHIP_MINS_OF_MEETING'
  | 'PARTNERSHIP_DEED'
  | 'FLOW_OF_FUNDS'
  | 'ORGANIZATION_STRUCTURE'
  | 'SHARE_STRUCTURE'
  | 'BUSINESS_REGISTRATION';

export type DocumentSubType = 'FRONT_SIDE' | 'BACK_SIDE' | 'SINGLE_SIDE';

export interface DocumentAdd {
  type: DocumentType;
  subType: DocumentSubType;
  issuedCountry: string;
  issuedDate?: string;
  expiryDate?: string;
  number?: string;
  description?: string;
  url?: string;
  fileId?: string;
  uboId?: string;
}

export interface AddDocumentsData {
  (userId: string, data: DocumentAdd[]): Promise<DocumentObjectList>;
}

export interface DocumentUpdate {
  issuedCountry?: string;
  issuedDate?: string;
  expiryDate?: string;
  number?: string;
  description?: string;
  url?: string;
  fileId?: string;
}

export interface UpdateDocumentData {
  (userId: string, documentId: string, data: DocumentUpdate): Promise<DocumentObject>;
}

export interface UboAdd {
  role?: string;
  roles: ('UBO' | 'DIRECTOR' | 'REPRESENTATIVE' | 'SHAREHOLDER')[];
  businessTitle?: string;
  firstName: string;
  firstNameLocal?: string;
  middleName?: string;
  middleNameLocal?: string;
  lastName: string;
  lastNameLocal?: string;
  nationality?: string;
  email?: string;
  phone?: string;
  address?: Address;
  dateOfBirth?: string;
  countryOfBirth?: string;
  stateOfBirth?: string;
  placeOfBirth?: string;
  gender?: 'M' | 'F';
  taxIdentificationNumber?: string;
  taxResidenceCountry?: string;
  govIdType?: 'PASSPORT' | 'ID_CARD' | 'DRIVERS';
  govIdCountry?: string;
  govIdNumber?: string;
  govIdFrontUrl?: string;
  govIdBackUrl?: string;
  govIdIssuanceDate?: string;
  govIdExpirationDate?: string;
  govIdIssuanceAuthority?: string;
  proofOfAddressType?: 'UTILITY_BILL' | 'BANK_STATEMENT' | 'RENTAL_AGREEMENT' | 'TAX_DOCUMENT';
  proofOfAddressUrl?: string;
  authLetterUrl?: string;
  shareProportion?: number;
  hasOwnership?: boolean;
  hasControl?: boolean;
  isSigner?: boolean;
  relationshipEstablishedAt?: string;
  supplementaryInfo?: string;
  supplementaryUrl?: string;
}

export interface AddUboData {
  (userId: string, data: UboAdd): Promise<UboObject>;
}

export interface UpdateUboData {
  (userId: string, uboId: string, data: UboAdd): Promise<UboObject>;
}

export interface FileUploadResult {
  id: string;
  createdAt: string;
  fileName: string;
  size: number;
  mimeType: string;
}

export interface UploadFileData {
  (file: Express.Multer.File): Promise<FileUploadResult>;
}

export interface TokenInfo {
  tokenAddress: string;
  standard: 'ERC20' | 'ERC721' | 'ERC1155' | HifiBridgeTokenStandard;
  name: string;
  symbol: string;
  decimals: number;
}

export interface WalletBalanceObject {
  balance: string;
  displayBalance: string;
  tokenInfo: TokenInfo;
}

export interface RetrieveWalletBalanceData {
  (
    userId: string,
    chain: 'POLYGON' | 'ETHEREUM' | 'SOLANA' | 'BASE' | HifiBridgeChain,
    currency: 'usdc' | 'usdt' | 'usdHifi' | HifiBridgeCurrency
  ): Promise<WalletBalanceObject>;
}

export interface ExternalWalletObject {
  id: string;
  userId: string;
  chain: 'POLYGON' | 'SOLANA' | 'ETHEREUM' | 'BASE' | HifiBridgeChain;
  name: string;
  address: string;
  referenceId: string;
  active: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface ListExternalWalletsRequestData {
  createdBefore?: string;
  limit?: string;
}

export interface ListExternalWalletsResponseData {
  count: number;
  externalWallets: ExternalWalletObject[];
  nextCursor?: string;
}

export interface ListExternalWalletsData {
  (userId: string, data?: ListExternalWalletsRequestData): Promise<ListExternalWalletsResponseData>;
}

export interface RetrieveExternalWalletData {
  (userId: string, externalWalletId: string): Promise<ExternalWalletObject>;
}

export interface WalletDepositObject {
  id: string;
  userId: string;
  createdAt: string;
  updatedAt: string;
  wallet: {
    id: string;
    address: string;
    chain: 'POLYGON' | 'SOLANA' | 'ETHEREUM' | 'BASE' | HifiBridgeChain;
    walletType: 'INDIVIDUAL' | HifiBridgeWalletType.Individual;
  };
  transaction: {
    transactionHash: string;
    chain: 'POLYGON' | 'SOLANA' | 'ETHEREUM' | 'BASE' | HifiBridgeChain;
    currency: string;
    status: 'COMPLETED' | 'CONFIRMED' | HifiBridgeTransactionStatus;
    sourceAddress: string;
    destinationAddress: string;
    contractAddress: string;
    amount: string;
    unitAmount: string;
  };
}

export interface ListWalletDepositsRequestData {
  chain: 'POLYGON' | 'ETHEREUM' | 'SOLANA' | 'BASE' | HifiBridgeChain;
  currency: 'usdc' | 'usdt' | 'usdHifi' | HifiBridgeCurrency;
  status?: 'CONFIRMED' | 'COMPLETED' | HifiBridgeTransactionStatus;
  createdAfter?: string;
  createdBefore?: string;
  limit?: string;
  minAmount?: number;
}

export interface ListWalletDepositsResponseData {
  count: number;
  deposits: WalletDepositObject[];
  nextCursor?: string;
}

export interface ListWalletDepositsData {
  (userId: string, data: ListWalletDepositsRequestData): Promise<ListWalletDepositsResponseData>;
}

export interface RetrieveWalletDepositData {
  (userId: string, depositId: string): Promise<WalletDepositObject>;
}
export interface AddWalletsRequestData {
  chains: ('POLYGON' | 'SOLANA' | 'ETHEREUM' | 'BASE' | HifiBridgeChain)[];
}

export interface AddWalletsData {
  (userId: string, data: AddWalletsRequestData): Promise<IndividualUserV2Object | BusinessUserV2Object>;
}
export interface CreateExternalWalletRequestData {
  address: string;
  chain: 'POLYGON' | 'SOLANA' | 'ETHEREUM' | 'BASE' | HifiBridgeChain;
  name: string;
  referenceId: string;
}

export interface CreateExternalWalletData {
  (userId: string, data: CreateExternalWalletRequestData): Promise<ExternalWalletObject>;
}

//ACCOUNT

export type AccountObject = AccountObjectUS | AccountObjectNG;

export interface AccountObjectUS {
  id: string;
  accountId: string;
  userId: string;
  createdAt: string;
  updatedAt: string;
  accountHolder: {
    type: 'individual' | 'business' | HifiBridgeAccountHolderType;
    name: string;
    address: Address;
  };
  accountNumber: string;
  routingNumber: string;
  bankName: string;
  beneficiaryName: string;
  currency: string;
  accountOwnerName: string;
  accountOwnerType: string;
  accountType: string;
  beneficiaryStreetLine1: string;
  beneficiaryStreetLine2: string | null;
  beneficiaryCity: string;
  beneficiaryState: string;
  beneficiaryPostalCode: string;
  beneficiaryCountry: string;
  us: {
    accountType: string;
    accountNumber: string;
    routingNumber: string;
    iban: string | null;
    swiftCode: string | null;
    bankName: string;
    bankCountry: string | null;
    bankAddress: Address | null;
    currency: string;
  };
  isValid: boolean;
  reason: string | null;
  rail: {
    currency: string;
    railType: 'onramp' | 'offramp' | HifiBridgeRail;
    paymentRail: string;
  };
}

export interface AccountObjectNG {
  id: string;
  userId: string;
  createdAt: string;
  type: string;
  accountHolder: {
    name: string;
    type: 'individual' | 'business' | HifiBridgeAccountHolderType;
    address: Address;
  };
  nigeriaGlobalNetwork: {
    bankName: string;
    accountNumber: string;
    currency: string;
    transferType: string;
  };
  currency: string;
  bankName: string;
  accountOwnerName: string;
  accountOwnerType: string;
  beneficiaryStreetLine1: string;
  beneficiaryCity: string;
  beneficiaryCountry: string;
  bankCountry: string;
  accountNumber: string;
  accountId: string;
  isValid: boolean;
  reason: string | null;
  rail: {
    currency: string;
    railType: 'onramp' | 'offramp' | HifiBridgeRail;
    paymentRail: string;
  };
}

//On-Ramps

export interface OnrampResponseData {
  transferType: string;
  transferDetails: {
    id: string;
    requestId: string;
    createdAt: string;
    updatedAt: string;
    status: string;
    failedReason: string | null;
    source: {
      userId: string;
      currency: string;
      amount: number;
      accountId?: string | null;
      user: {
        email: string;
        lastName?: string;
        firstName?: string;
        businessName?: string | null;
      };
      bankInfo?: any | null;
    };
    destination: {
      userId: string;
      currency: string;
      chain?: string;
      walletAddress?: string | null;
      externalWalletId?: string | null;
      amount?: number | null;
      user: {
        email: string;
        lastName?: string;
        firstName?: string;
        businessName?: string | null;
      };
    };
    receipt: {
      transactionHash: string | null;
    };
    developerFee?: any | null;
    virtualAccountId?: string | null;
    quoteInformation?: {
      sendGross: { amount: string; currency: string };
      sendNet: { amount: string; currency: string };
      railFee: { amount: string; currency: string };
      receiveGross: { amount: string; currency: string };
      receiveNet: { amount: string; currency: string };
      rate: string;
      expiresAt?: string;
    } | null;
    depositInfo?: {
      bankName?: string;
      bankAddress?: string;
      beneficiary?: { name: string; address: string };
      ach?: { routingNumber?: string; accountNumber?: string } | null;
      wire?: { routingNumber?: string; accountNumber?: string } | null;
      rtp?: { routingNumber?: string; accountNumber?: string } | null;
      reference?: string;
      depositBy?: string;
      instruction?: string;
    } | null;
  };
}
export interface ListAccountsRequestData {
  rail?: 'onramp' | 'offramp';
  type?:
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
  currency?: string;
  limit?: string;
  createdBefore?: string;
  createdAfter?: string;
}

export interface ListAccountsResponseData {
  count: number;
  banks: AccountObject[];
  nextCursor?: string;
}

export interface ListAccountsData {
  (userId: string, data?: ListAccountsRequestData): Promise<ListAccountsResponseData>;
}

export interface RetrieveAccountData {
  (userId: string, accountId: string): Promise<AccountObject>;
}

export interface CreateAccountRequestData {
  rail: 'onramp' | 'offramp' | HifiBridgeRail;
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
    | 'chinaGlobalNetwork'
    | HifiBridgeAccountType;
  accountHolder?: {
    type: 'individual' | 'business' | HifiBridgeAccountHolderType;
    name: string;
    email?: string;
    phone?: string;
    address?: Address;
    idType?: string;
    idNumber?: string;
    dateOfBirth?: string;
    nationality?: string;
    formationDate?: string;
  };
  us?: {
    transferType: 'ach' | 'wire' | HifiBridgeTransferType;
    accountType: 'Checking' | 'Savings' | HifiBridgeBankAccountType;
    accountNumber?: string;
    routingNumber?: string;
    iban?: string;
    swiftCode?: string;
    bankName: string;
    bankAddress?: Address;
    currency: 'usd';
  };
  brazil?: {
    pixKey: string;
    currency: 'brl';
  };
  colombia?: {
    bankName?: string;
    bankCode?: string;
    accountNumber: string;
    accountType: 'checking' | 'savings' | HifiBridgeColombiaAccountType;
    currency: 'cop';
  };
  argentina?: {
    accountType: 'CVU' | 'CBU' | 'ALIAS' | HifiBridgeArgentinaAccountType;
    accountNumber: string;
    currency: 'ars';
  };
  mexico?: {
    speiProtocol: 'clabe' | 'debitcard' | 'phonenum' | HifiBridgeSpeiProtocol;
    speiInstitutionCode?: string;
    speiClabe: string;
    currency: 'mxn';
  };
  africa?: {
    financialInstitute: string;
    accountType: 'momo' | 'bank' | HifiBridgeAfricaAccountType;
    accountNumber?: string;
    currency: string;
    country: string;
  };
  brazilGlobalNetwork?: {
    email?: string;
    phone?: string;
    pix?: string;
    currency: 'brl';
  };
  nigeriaGlobalNetwork?: {
    bankName: string;
    accountNumber: string;
    currency: 'ngn';
  };
  mexicoGlobalNetwork?: {
    speiClabe: string;
    currency: 'mxn';
  };
  hongKongGlobalNetwork?: {
    bankName: string;
    accountNumber: string;
    swiftCode: string;
    currency: 'hkd' | 'usd';
  };
  chinaGlobalNetwork?: {
    bankName: string;
    accountNumber: string;
    swiftCode: string;
    currency: 'usd' | 'cny';
  };
}

export interface CreateAccountResponseData {
  status: string;
  message: string;
  id: string;
}

export interface CreateAccountData {
  (userId: string, data: CreateAccountRequestData): Promise<CreateAccountResponseData>;
}

export interface DeleteAccountResponseData {
  status: string;
  message: string;
  id: string;
}

export interface DeleteAccountData {
  (userId: string, accountId: string): Promise<DeleteAccountResponseData>;
}

//VIRTUAL ACCOUNTS

export interface VirtualAccountObject {
  id: string;
  createdAt: string;
  updatedAt: string;
  userId: string;
  source: {
    paymentRail: string[];
    currency: string;
  };
  destination: {
    chain: string;
    currency: string;
    walletAddress: string;
    externalWalletId: string | null;
  };
  status: 'activated' | 'deactivated' | HifiBridgeVirtualAccountStatus;
  microDeposits?: {
    count: number;
    data: {
      createdAt: string;
      currency: string;
      amount: number;
      sourceBankInfo: {
        bankName: string;
        senderName: string;
        routingNumber: string;
        accountNumber: string;
        accountType: string;
        fedBatchId: string;
        imad: string;
        omad: string;
        traceNumber: string;
        bankAddress: string;
        description: string;
        paymentRail: 'ach' | 'wire' | 'rtp' | HifiBridgePaymentRail;
      };
    }[];
  };
  depositInstructions: {
    bankName: string;
    bankAddress: string;
    swiftCode?: string;
    beneficiary: {
      name: string;
      address: string;
    };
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
    reference?: string;
    depositBy?: string;
    instruction: string;
  };
  settlementRuleId: string | null;
}

export interface ListVirtualAccountsRequestData {
  sourceCurrency?: 'usd';
  destinationCurrency?: 'usdc' | 'usdt';
  destinationChain?: 'POLYGON';
  limit?: string;
  createdBefore?: string;
  createdAfter?: string;
}

export interface ListVirtualAccountsResponseData {
  count: number;
  data: VirtualAccountObject[];
  nextCursor?: string;
}

export interface ListVirtualAccountsData {
  (userId: string, data?: ListVirtualAccountsRequestData): Promise<ListVirtualAccountsResponseData>;
}

export interface RetrieveVirtualAccountRequestData {
  limit?: string;
  createdBefore?: string;
  createdAfter?: string;
}

export interface RetrieveVirtualAccountData {
  (userId: string, accountId: string, data?: RetrieveVirtualAccountRequestData): Promise<VirtualAccountObject>;
}

export interface CreateVirtualAccountRequestData {
  sourceCurrency: 'usd';
  destinationCurrency: 'usdc' | 'usdt' | HifiBridgeCurrency;
  destinationChain?: 'POLYGON' | 'ETHEREUM' | 'SOLANA' | 'BASE' | HifiBridgeChain;
  externalWalletId?: string;
}

export interface CreateVirtualAccountResponseData {
  message: string;
  accountInfo: VirtualAccountObject;
}

export interface CreateVirtualAccountData {
  (userId: string, data: CreateVirtualAccountRequestData): Promise<CreateVirtualAccountResponseData>;
}

export interface UpdateVirtualAccountRequestData {
  sourceCurrency: 'usd';
  destinationCurrency: 'usdc' | 'usdt' | HifiBridgeCurrency;
  destinationChain?: 'POLYGON' | 'ETHEREUM' | 'SOLANA' | 'BASE' | HifiBridgeChain;
  externalWalletId?: string;
}

export interface UpdateVirtualAccountResponseData {
  message: string;
  virtualAccountInfo: VirtualAccountObject;
}

export interface UpdateVirtualAccountData {
  (userId: string, accountId: string, data: UpdateVirtualAccountRequestData): Promise<UpdateVirtualAccountResponseData>;
}

export interface DeactivateVirtualAccountResponseData {
  message: string;
  accountInfo: VirtualAccountObject;
}

export interface DeactivateVirtualAccountData {
  (userId: string, accountId: string): Promise<DeactivateVirtualAccountResponseData>;
}

export interface ReactivateVirtualAccountResponseData {
  message: string;
  accountInfo: VirtualAccountObject;
}

export interface ReactivateVirtualAccountData {
  (userId: string, accountId: string): Promise<ReactivateVirtualAccountResponseData>;
}

export interface SimulateVirtualAccountDepositRequestData {
  amount: string;
  paymentRail: 'WIRE' | 'ACH' | HifiBridgePaymentRail;
  requestId: string;
  source: {
    routingNumber: string;
    accountNumber: string;
    name: string;
    bankName: string;
  };
  userId?: string;
  reference?: string;
  description?: string;
}

export interface SimulateVirtualAccountDepositData {
  (
    userId: string,
    accountId: string,
    data: SimulateVirtualAccountDepositRequestData
  ): Promise<SimulateVirtualAccountDepositRequestData>;
}

//ONRAMPS

export interface OnrampRecordObject {
  transferType: string;
  transferDetails: {
    id: string;
    requestId: string;
    createdAt: string;
    updatedAt: string;
    status: string;
    failedReason: string | null;
    source: {
      userId: string;
      currency: string;
      amount: number;
      accountId?: string | null;
      user: {
        email: string;
        lastName?: string;
        firstName?: string;
        businessName?: string | null;
      };
      bankInfo?: {
        bankName?: string;
        beneficiaryName?: string;
        description?: string;
        routingNumber?: string;
        referenceNumber?: string;
        imad?: string;
        omad?: string;
        bankAddress?: string;
      } | null;
    };
    destination: {
      userId: string;
      currency: string;
      chain?: string;
      walletAddress?: string | null;
      externalWalletId?: string | null;
      amount?: number | null;
      user: {
        email: string;
        lastName?: string;
        firstName?: string;
        businessName?: string | null;
      };
    };
    receipt: {
      transactionHash: string | null;
    };
    developerFee?: any | null;
    virtualAccountId?: string | null;
    quoteInformation?: {
      sendGross: { amount: string; currency: string };
      sendNet: { amount: string; currency: string };
      railFee: { amount: string; currency: string };
      receiveGross: { amount: string; currency: string };
      receiveNet: { amount: string; currency: string };
      rate: string;
      expiresAt?: string;
    } | null;
    depositInfo?: {
      bankName?: string;
      bankAddress?: string;
      beneficiary?: { name: string; address: string };
      ach?: { routingNumber?: string; accountNumber?: string } | null;
      wire?: { routingNumber?: string; accountNumber?: string } | null;
      rtp?: { routingNumber?: string; accountNumber?: string } | null;
      reference?: string;
      depositBy?: string;
      instruction?: string;
    } | null;
  };
}

export interface ListOnrampsRequestData {
  userId?: string;
  limit?: string;
  createdBefore?: string;
  createdAfter?: string;
}

export interface ListOnrampsResponseData {
  count: number;
  records: OnrampRecordObject[];
  nextCursor?: string;
}

export interface ListOnrampsData {
  (data?: ListOnrampsRequestData): Promise<ListOnrampsResponseData>;
}

export interface OnrampRateItem {
  transferType: string;
  conversionRate: string;
}

export interface OnrampRateObject {
  fromCurrency: string;
  toCurrency: string;
  conversionRate: string;
  conversionRates?: OnrampRateItem[];
}

export interface RetrieveOnrampRateData {
  (data?: Record<string, any>): Promise<OnrampRateObject>;
}

export interface RetrieveOnrampData {
  (transferId: string): Promise<OnrampRecordObject>;
}

export interface CreateOnrampRequestData {
  requestId?: string;
  source: {
    currency: string;
    userId?: string;
    amount: number;
    transferType?: string;
    accountId?: string | null;
    bankInfo?: any | null;
  };
  destination: {
    amount?: number | null;
    currency: string;
    chain?: string;
    userId?: string;
    externalWalletId?: string | null;
  };
  purposeOfPayment?: string;
  isInstant?: boolean;
  fee?: {
    type: 'FIX' | 'PERCENTAGE' | 'FLAT' | HifiBridgeFeeType;
    value: number | string;
  };
  developerFee?: any | null;
}

export interface CreateOnrampData {
  (data: CreateOnrampRequestData): Promise<OnrampRecordObject>;
}

export interface RefreshOnrampQuoteData {
  (transferId: string): Promise<OnrampRecordObject>;
}

export interface AcceptOnrampQuoteData {
  (transferId: string): Promise<OnrampRecordObject>;
}

//OFFRAMPS

export interface OfframpRecordObject {
  transferType: string;
  transferDetails: {
    id: string;
    requestId: string;
    createdAt: string;
    updatedAt: string;
    status:
      | 'NOT_INITIATED'
      | 'CREATED'
      | 'OPEN_QUOTE'
      | 'CRYPTO_INITIATED'
      | 'AWAITING_FUNDS'
      | 'CRYPTO_PENDING'
      | 'CRYPTO_PROCESSED'
      | 'FIAT_INITIATED'
      | 'FIAT_PENDING'
      | 'COMPLETED'
      | 'FIAT_FAILED'
      | 'CRYPTO_RETURNED'
      | 'CRYPTO_FAILED'
      | 'QUOTE_FAILED'
      | 'IN_REVIEW'
      | HifiBridgeOfframpStatus;
    failedReason: string | null;
    source: {
      userId: string;
      chain: string;
      currency: string;
      amount: number;
      walletAddress: string;
      user: {
        email: string;
        firstName?: string;
        lastName?: string;
        businessName?: string;
      };
    };
    destination: {
      userId: string;
      amount: number;
      currency: string;
      wireMessage?: string;
      achReference?: string;
      paymentReference?: string;
      user: {
        email: string;
        firstName?: string;
        lastName?: string;
        businessName?: string;
      };
      accountId: string;
      sameDayAch?: boolean;
    };
    receipt: {
      transactionHash: string | null;
      paymentTracking: {
        fedBatchId?: string;
        imad?: string;
        omad?: string;
        traceNumber?: string;
        paymentRail: 'wire' | 'ach' | 'rtp' | 'swift' | HifiBridgePaymentRail;
      };
    };
    developerFee: {
      id: string;
      transactionHash: string | null;
      fees: {
        type: 'PERCENTAGE' | 'FLAT' | HifiBridgeFeeType;
        value: string;
        amount: string;
        walletAddress: string;
      }[];
    };
    quoteInformation: {
      sendGross: {
        amount: string;
        currency: string;
      };
      sendNet: {
        amount: string;
        currency: string;
      };
      receiveGross: {
        amount: string;
        currency: string;
      };
      receiveNet: {
        amount: string;
        currency: string;
      };
      rate: string;
      expiresAt?: string;
    };
    depositInformation: {
      id: string;
      fromAddress: string;
      toAddress: string;
      currency: string;
      contractAddress: string;
      rawAmount: string;
      amount: number;
      chain: string;
      collected: boolean;
      collectable: boolean;
      expiresAt: string;
      transactionHash: string | null;
    }[];
  };
}

export interface ListOfframpsRequestData {
  userId?: string;
  limit?: string;
  createdBefore?: string;
  createdAfter?: string;
}

export interface ListOfframpsResponseData {
  count: number;
  records: OfframpRecordObject[];
  nextCursor?: string;
}

export interface ListOfframpsData {
  (data?: ListOfframpsRequestData): Promise<ListOfframpsResponseData>;
}

export interface RetrieveOfframpData {
  (transferId: string): Promise<OfframpRecordObject>;
}

export interface OfframpConversionRateObject {
  fromCurrency: 'usdc';
  toCurrency:
    | 'usd'
    | 'brl'
    | 'mxn'
    | 'ugx'
    | 'ngn'
    | 'kes'
    | 'tzs'
    | 'mwk'
    | 'xaf'
    | 'bwp'
    | 'zar'
    | 'usd-hka'
    | 'usd-chn'
    | 'cny'
    | 'hkd';
  conversionRate: string;
  conversionRates: {
    transferType: string;
    conversionRate: string;
  }[];
}

export interface RetrieveOfframpRateRequestData {
  fromCurrency: 'usdc';
  toCurrency:
    | 'usd'
    | 'brl'
    | 'mxn'
    | 'ugx'
    | 'ngn'
    | 'kes'
    | 'tzs'
    | 'mwk'
    | 'xaf'
    | 'bwp'
    | 'zar'
    | 'usd-hka'
    | 'usd-chn'
    | 'cny'
    | 'hkd';
}

export interface RetrieveOfframpRateData {
  (data: RetrieveOfframpRateRequestData): Promise<OfframpConversionRateObject>;
}

export interface CreateOfframpRequestData {
  requestId: string;
  purposeOfPayment?: string;
  supportingDocumentType?: string;
  supportingDocumentUrl?: string;
  description?: string;
  source: {
    amount?: number;
    currency: 'usdc' | 'usdt' | 'usdHifi' | HifiBridgeCurrency;
    chain: 'POLYGON' | 'ETHEREUM' | 'SOLANA' | 'BASE' | HifiBridgeChain;
    userId?: string;
    externalWalletId?: string;
  };
  destination: {
    amount?: number;
    currency: string;
    accountId: string;
    userId?: string;
    sameDayAch?: boolean;
    achReference?: string;
    sepaReference?: string;
    wireMessage?: string;
    paymentReference?: string;
    swiftReference?: string;
    swiftCharges?: 'sha' | 'our' | HifiBridgeSwiftCharges;
  };
  developerFee?: {
    fees: {
      type: 'PERCENTAGE' | 'FLAT' | HifiBridgeFeeType;
      value: string;
      walletAddress: string;
    }[];
  }[];
}

export interface CreateOfframpData {
  (data: CreateOfframpRequestData): Promise<OfframpRecordObject>;
}

export interface AcceptOfframpQuoteData {
  (transferId: string): Promise<OfframpRecordObject>;
}

//WALLET TRANSFERS

export interface ApprovalVoteObject {
  approverId: string;
  vote: 'APPROVE' | 'REJECT' | HifiBridgeApprovalVote;
  comment: string;
  createdAt: string;
}

export interface ApprovalObject {
  id: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  transferId: string;
  transferType: string;
  fromDashboard: boolean;
  initiatorProfileId: string;
  votes?: ApprovalVoteObject[];
}

export interface UserObject {
  email: string;
  lastName: string;
  firstName: string;
  businessName: string | null;
}

export interface SourceObject {
  userId: string;
  walletAddress: string;
  walletType: string;
  user: UserObject;
}

export interface DestinationObject {
  userId: string;
  walletType: string;
  walletAddress: string;
  user: UserObject;
}

export interface ReceiptObject {
  transactionHash: string;
  userOpHash: string;
}

export interface DeveloperFeeObject {
  feeId: string;
  feeType: string;
  feeAmount: number;
  feePercent: number;
  status: string;
  transactionHash: string | null;
  failedReason: string | null;
}

export interface CryptoTransferDetails {
  id: string;
  requestId: string;
  createdAt: string;
  updatedAt: string;
  chain: string;
  currency: string;
  contractAddress: string;
  status: string;
  failedReason: string;
  approval?: ApprovalObject;
  source: SourceObject;
  destination: DestinationObject;
  amount: number;
  amountIncludeDeveloperFee: number;
  receipt?: ReceiptObject;
  developerFee?: DeveloperFeeObject;
}

export interface CryptoTransferRecord {
  transferType: string;
  transferDetails: CryptoTransferDetails;
}

export interface ListCryptoTransfersRequestData {
  userId?: string;
  limit?: string;
  createdBefore?: string;
  createdAfter?: string;
}

export interface ListCryptoTransfersResponseData {
  count: number;
  records: CryptoTransferRecord[];
  nextCursor: string;
}

export interface ListCryptoTransfersData {
  (data?: ListCryptoTransfersRequestData): Promise<ListCryptoTransfersResponseData>;
}

export interface RetrieveCryptoTransferData {
  (transferId: string): Promise<CryptoTransferRecord>;
}
export interface ListBatchCryptoTransfersRequestData {
  userId?: string;
  limit?: string;
  createdBefore?: string;
  createdAfter?: string;
}
export interface BatchCryptoTransferSource {
  userId: string;
  walletAddress: string;
  walletType: 'INDIVIDUAL' | 'BUSINESS' | HifiBridgeWalletType;
}

export interface BatchCryptoTransferDestinationItem {
  amount: string;
  userId: string;
  walletAddress?: string;
}

export interface BatchCryptoTransferDestination {
  batch: BatchCryptoTransferDestinationItem[];
}

export interface BatchCryptoTransferReceipt {
  transactionHash: string;
  userOpHash?: string;
  approval?: ApprovalObject;
}

export interface BatchCryptoTransferDetails {
  id: string;
  requestId: string;
  createdAt: string;
  updatedAt: string;
  chain: string;
  currency: string;
  contractAddress: string;
  status: string;
  failedReason?: string;
  source: BatchCryptoTransferSource;
  destination: BatchCryptoTransferDestination;
  receipt: BatchCryptoTransferReceipt;
}

export interface BatchCryptoTransferRecord {
  transferType: string;
  transferDetails: BatchCryptoTransferDetails;
}

export interface ListBatchCryptoTransfersResponseData {
  count: number;
  records: BatchCryptoTransferRecord[];
  nextCursor: string;
}

export interface ListBatchCryptoTransfersData {
  (data?: ListBatchCryptoTransfersRequestData): Promise<ListBatchCryptoTransfersResponseData>;
}

export interface RetrieveBatchCryptoTransferData {
  (transferId: string): Promise<BatchCryptoTransferRecord>;
}

export interface CreateCryptoTransferRequestData {
  requestId: string;
  currency: 'usdc' | 'usdt' | 'usdHifi' | HifiBridgeCurrency;
  amount: number;
  chain: 'POLYGON' | 'ETHEREUM' | 'BASE' | 'SOLANA' | HifiBridgeChain;
  source: {
    userId: string;
  };
  destination: {
    userId?: string;
    walletAddress?: string;
  };
  fee?: {
    type: 'FIX' | 'PERCENT' | HifiBridgeFeeType;
    value: number;
  };
  requireApproval?: boolean;
}

export interface CreateCryptoTransferData {
  (data: CreateCryptoTransferRequestData): Promise<CryptoTransferRecord>;
}

export interface CreateBatchCryptoTransferRequestData {
  requestId: string;
  currency: 'usdc';
  chain: 'POLYGON';
  source: {
    userId: string;
  };
  destination: {
    batch: {
      userId?: string;
      walletAddress?: string;
      amount: string;
    }[];
  };
  requireApproval?: boolean;
}

export interface CreateBatchCryptoTransferData {
  (data: CreateBatchCryptoTransferRequestData): Promise<BatchCryptoTransferRecord>;
}

//WALLET BRIDGES

export interface ListBridgingRequestsRequestData {
  userId?: string;
  limit?: string;
  createdBefore?: string;
  createdAfter?: string;
}

export interface BridgeAssetTransferObject {
  transferType: string;
  transferDetails: {
    id: string;
    requestId: string;
    createdAt: string;
    updatedAt: string;
    amount: number;
    status: string;
    source: {
      userId: string;
      walletAddress: string;
      chain: string;
      currency: string;
    };
    destination: {
      userId: string;
      walletAddress: string;
      chain: string;
      currency: string;
    };
    receipt?: {
      transactionHash: string;
      operations: {
        mint?: {
          transactionHash: string | null;
          userOpHash: string | null;
          chain: string | null;
        };
        burn?: {
          transactionHash: string | null;
          userOpHash: string | null;
          chain: string | null;
        };
        approve?: {
          transactionHash: string | null;
          userOpHash: string | null;
          chain: string | null;
        };
      };
    };
    failedReason: string | null;
    fee: number | null;
    quoteInformation: {
      sendGross: {
        amount: string;
        currency: string;
      };
      sendNet: {
        amount: string;
        currency: string;
      };
      railFee: {
        amount: string;
        currency: string;
      };
      receiveGross: {
        amount: string;
        currency: string;
      };
      receiveNet: {
        amount: string;
        currency: string;
      };
      rate: string;
      expiresAt: string;
    };
  };
}

export interface ListBridgingRequestsResponseData {
  count: number;
  data: BridgeAssetTransferObject[];
  nextCursor?: string;
}

export interface ListBridgingRequestsData {
  (data?: ListBridgingRequestsRequestData): Promise<ListBridgingRequestsResponseData>;
}

export interface RetrieveBridgingRequestData {
  (transferId: string): Promise<BridgeAssetTransferObject>;
}

export interface CreateBridgingRequestRequestData {
  requestId: string;
  amount: number;
  source: {
    userId: string;
    chain: string;
    currency: string;
  };
  destination: {
    userId?: string;
    chain: string;
    currency: string;
    walletAddress?: string;
  };
  requireApproval?: boolean;
}

export interface CreateBridgingRequestData {
  (data: CreateBridgingRequestRequestData): Promise<BridgeAssetTransferObject>;
}

export interface AcceptBridgingRequestData {
  (transferId: string): Promise<BridgeAssetTransferObject>;
}

//WALLET SWAPS

export interface ListSwapsRequestData {
  userId?: string;
  limit?: string;
  createdBefore?: string;
  createdAfter?: string;
}

export interface WalletSwapAmountObject {
  amount: string;
  currency: string;
}

export interface WalletSwapFeeObject {
  id: string;
  amount: number;
  currency: string;
  type: 'EXCHANGE_FEE' | 'GAS_FEE';
  timing: 'ON_INVOICE' | 'ON_TRANSACTION';
}

export interface WalletSwapBillingInformationObject {
  fees: WalletSwapFeeObject[];
}

export interface WalletSwapQuoteInformationObject {
  sendGross: WalletSwapAmountObject;
  sendNet: WalletSwapAmountObject;
  receiveGross: WalletSwapAmountObject;
  receiveNet: WalletSwapAmountObject;
  rate: string;
  expiresAt: string;
}

export interface WalletSwapSourceObject {
  currency: string;
  amount: number;
  chain: string;
  userId: string;
}

export interface WalletSwapDestinationObject {
  currency: string;
  userId: string;
  externalWalletId: string | null;
  amount: number | null;
  chain: string;
  walletAddress: string;
}

export interface WalletSwapDetailsObject {
  id: string;
  requestId: string;
  status: 'PENDING' | 'COMPLETED' | 'FAILED' | 'CANCELLED' | HifiBridgeSwapStatus;
  createdAt: string;
  updatedAt: string;
  source: WalletSwapSourceObject;
  destination: WalletSwapDestinationObject;
  error: string | null;
  errorDetails: string | null;
  quoteInformation: WalletSwapQuoteInformationObject;
  billingInformation: WalletSwapBillingInformationObject;
}

export interface WalletSwapObject {
  transferType: string;
  transferDetails: WalletSwapDetailsObject;
}

export interface ListSwapsResponseData {
  count: number;
  data: WalletSwapObject[];
  nextCursor?: string;
}

export interface ListSwapsData {
  (data?: ListSwapsRequestData): Promise<ListSwapsResponseData>;
}

export interface RetrieveSwapData {
  (swapId: string): Promise<WalletSwapObject>;
}

export interface CreateSwapRequestData {
  requestId: string;
  source: {
    userId: string;
    chain: string;
    currency: string;
    amount?: string;
  };
  destination: {
    userId?: string;
    externalWalletId?: string;
    walletAddress?: string;
    chain: string;
    currency: string;
    amount?: string;
  };
}

export interface CreateSwapData {
  (data: CreateSwapRequestData): Promise<WalletSwapObject>;
}

export interface AcceptSwapData {
  (swapId: string): Promise<WalletSwapObject>;
}

export interface ListPendingTransferApprovalsRequestData {
  limit?: number;
  offset?: number;
}

export interface TransferApprovalSummary {
  id: string;
  transferId: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'EXPIRED' | HifiBridgeTransferApprovalStatus;
  createdAt: string;
  updatedAt: string;
  transferType: 'WALLET.TRANSFER' | 'WALLET.TRANSFER.BATCH' | 'WALLET.BRIDGE' | HifiBridgeTransferApprovalType;
}

export interface ListPendingTransferApprovalsResponseData {
  success: boolean;
  message: string;
  count: number;
  approvals: TransferApprovalSummary[];
}

export interface ListPendingTransferApprovalsData {
  (data?: ListPendingTransferApprovalsRequestData): Promise<ListPendingTransferApprovalsResponseData>;
}

export interface ApprovalVote {
  approverId: string;
  vote: 'APPROVE' | 'REJECT' | HifiBridgeApprovalVote;
  comment: string | null;
  createdAt: string;
}

export interface TransferApprovalDetail {
  id: string;
  transferId: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'EXPIRED' | HifiBridgeTransferApprovalStatus;
  createdAt: string;
  updatedAt: string;
  transferType: 'WALLET.TRANSFER' | 'WALLET.TRANSFER.BATCH' | 'WALLET.BRIDGE' | HifiBridgeTransferApprovalType;
  votes: ApprovalVote[];
}

export interface GetTransferApprovalResponseData {
  success: boolean;
  message: string;
  approval: TransferApprovalDetail;
}

export interface GetTransferApprovalData {
  (approvalId: string): Promise<GetTransferApprovalResponseData>;
}

export interface ApproveTransferRequestData {
  comment?: string;
}

export interface ApproveTransferResponseData {
  success: boolean;
  message: string;
  approvalId: string;
  status: 'APPROVED' | HifiBridgeTransferApprovalStatus.Approved;
  timestamp: string;
}

export interface ApproveTransferData {
  (approvalId: string, data?: ApproveTransferRequestData): Promise<ApproveTransferResponseData>;
}

export interface RejectTransferRequestData {
  reason: string;
}

export interface RejectTransferResponseData {
  success: boolean;
  message: string;
  approvalId: string;
  status: 'REJECTED' | HifiBridgeTransferApprovalStatus.Rejected;
  reason: string;
  timestamp: string;
}

export interface RejectTransferData {
  (approvalId: string, data: RejectTransferRequestData): Promise<RejectTransferResponseData>;
}

//SETTLEMENT RULES

export interface ListSettlementRulesRequestData {
  limit?: string;
  createdBefore?: string;
  createdAfter?: string;
  chain?: 'BASE' | 'POLYGON' | 'ETHEREUM' | 'SOLANA' | HifiBridgeChain;
}

export interface SettlementRuleTier {
  min: string;
  max: string;
  value: number;
}

export interface SettlementRule {
  type: 'PERCENTAGE' | 'FIXED' | HifiBridgeFeeType;
  calculationModel: 'FIXED' | 'TIERED' | HifiBridgeFeeCalculationModel;
  value: number | null;
  tiers: SettlementRuleTier[] | null;
  walletAddress: string;
}

export interface SettlementRuleResponse {
  id: string;
  chain: 'BASE' | 'POLYGON' | 'ETHEREUM' | 'SOLANA' | HifiBridgeChain;
  includeHIFIFee: boolean;
  rules: SettlementRule[];
}

export interface ListSettlementRulesResponseData {
  count: number;
  rules: SettlementRuleResponse[];
  nextCursor: string | null;
}

export interface ListSettlementRulesData {
  (data?: ListSettlementRulesRequestData): Promise<ListSettlementRulesResponseData>;
}

export interface RetrieveSettlementRuleData {
  (ruleId: string): Promise<SettlementRuleResponse>;
}

export interface CreateSettlementRuleRequestData {
  requestId: string;
  chain: 'BASE' | 'POLYGON' | 'ETHEREUM' | 'SOLANA' | HifiBridgeChain;
  includeHIFIFee: boolean;
  rules: SettlementRule[];
}

export interface CreateSettlementRuleData {
  (data: CreateSettlementRuleRequestData): Promise<SettlementRuleResponse>;
}

export interface UpdateSettlementRuleRequestData {
  requestId: string;
  chain: 'BASE' | 'POLYGON' | 'ETHEREUM' | 'SOLANA' | HifiBridgeChain;
  includeHIFIFee: boolean;
  rules: SettlementRule[];
}

export interface UpdateSettlementRuleData {
  (ruleId: string, data: UpdateSettlementRuleRequestData): Promise<SettlementRuleResponse>;
}

export interface ApplySettlementRuleResponseData {
  message: string;
}

export interface ApplySettlementRuleData {
  (userId: string, accountId: string, ruleId: string): Promise<ApplySettlementRuleResponseData>;
}

export interface DeleteSettlementRuleResponseData {
  message: string;
}

export interface DeleteSettlementRuleData {
  (ruleId: string): Promise<DeleteSettlementRuleResponseData>;
}

export interface RemoveSettlementRuleData {
  (userId: string, accountId: string): Promise<ApplySettlementRuleResponseData>;
}
