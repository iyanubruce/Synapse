export interface Address {
  line1: string;
  line2?: string;
  city: string;
  state: string;
  country: string;
  postal_code: string;
}
export const GRAPH_EMPLOYMENT_STATUSES = ['employed', 'self_employed', 'unemployed', 'student', 'retired'] as const;
export type GraphEmploymentStatus = (typeof GRAPH_EMPLOYMENT_STATUSES)[number];

export const GRAPH_PRIMARY_PURPOSES = ['business', 'personal', 'salary', 'freelance'] as const;
export type GraphPrimaryPurpose = (typeof GRAPH_PRIMARY_PURPOSES)[number];

export const GRAPH_SOURCE_OF_FUNDS = [
  'salary',
  'savings',
  'business',
  'freelance',
  'investment',
  'government_benefits',
  'pension'
] as const;
export type GraphSourceOfFunds = (typeof GRAPH_SOURCE_OF_FUNDS)[number];

export interface BackgroundInformation {
  employment_status?: GraphEmploymentStatus;
  occupation?: string;
  primary_purpose?: GraphPrimaryPurpose;
  source_of_funds?: GraphSourceOfFunds;
  expected_monthly_inflow?: number;
}

export const GRAPH_DOCUMENT_TYPES = [
  'passport',
  'drivers_license',
  'nin',
  'voters_card',
  'utility_bill',
  'bank_statement',
  'residence_permit',
  'drivers_licence',
  'national_id'
] as const;

export type GraphDocumentType = (typeof GRAPH_DOCUMENT_TYPES)[number];

export interface DocumentItem {
  type: GraphDocumentType;
  url: string;
  issue_date?: string;
  expiry_date?: string;
}
export const GraphIdType = ['passport', 'drivers_license', 'nin', 'voters_card'] as const;
export type GraphIdType = (typeof GraphIdType)[number];

export const id_levels = ['primary', 'secondary'] as const;
export type IdLevel = (typeof id_levels)[number];

export interface CreatePersonRequestData {
  id_level: IdLevel;
  name_first: string;
  name_last: string;
  name_other: string;
  phone: string;
  email: string;
  dob: string;
  id_type: GraphIdType;
  id_number: string;
  id_country: string;
  bank_id_number: string;
  kyc_level?: 'preliminary' | 'basic';
  address: Address;
  background_information?: BackgroundInformation;
  documents: DocumentItem[];
}

export interface IndividualRecord {
  id: string;
  name_first: string;
  name_last: string;
  name_other: string;
  email: string;
  phone: string;
  dob: string;
  id_level: string;
  id_type: string;
  id_number: string;
  id_country: string;
  id_upload_type: string;
  id_upload: string;
  address_line1: string;
  address_city: string;
  address_state: string;
  address_country: string;
  status: string;
  kyc_status: string;
  kyc_level: string;
  is_deleted: boolean;
  background_information: BackgroundInformation;
  created_at: string;
  updated_at: string;
  meta?: string;
}

export interface CreatePersonResponseData {
  status: string;
  message: string;
  data: IndividualRecord;
}

export interface CreatePersonData {
  (data: CreatePersonRequestData): Promise<CreatePersonResponseData>;
}

export interface Whitelist {
  account_number: string;
  bank_id: string;
}

export interface CreateAccountRequestData {
  person_id?: string;
  business_id?: string;
  label: string;
  currency: string;
  autosweep_enabled?: boolean;
  whitelist_enabled?: boolean;
  whitelist?: Whitelist;
}

export interface CreateAccountResponseData {
  status: string;
  message: string;
  data: BankAccountRecord;
}

export interface CreateAccountData {
  (data: CreateAccountRequestData): Promise<CreateAccountResponseData>;
}

export interface PersonRecord {
  id: string;
  name_first: string;
  name_last: string;
  name_other: string;
  email: string;
  phone: string;
  dob: string;
  id_level: string;
  id_type: string;
  id_number: string;
  id_country: string;
  id_upload: string;
  id_upload_type: string;
  bank_id_number: string;
  bank_id_type: string;
  address_line1: string;
  address_city: string;
  address_state: string;
  address_country: string;
  status: string;
  kyc_status: string;
  kyc_level: string;
  is_deleted: boolean;
  created_at: string;
  updated_at: string;
}

export interface FetchPersonDataResponseData {
  data: PersonRecord;
  message: string;
  status: string;
}

export interface FetchPersonData {
  (person_id: string, env: 'test' | 'live'): Promise<FetchPersonDataResponseData>;
}

export interface UpdatePersonRequestBody {
  name_first?: string;
  name_last?: string;
  name_other?: string;
  address?: Address;
  background_information?: BackgroundInformation;
  documents?: DocumentItem[];
}

export interface UpdatePersonData {
  (person_id: string, data: UpdatePersonRequestBody, env: 'test' | 'live'): Promise<FetchPersonDataResponseData>;
}

export interface UpgradePersonKycData {
  (person_id: string, data: UpgradePersonKycRequestData, env: 'test' | 'live'): Promise<UpgradePersonKycResponseData>;
}

export interface UpgradePersonKycRequestData {
  id_type: 'passport' | 'drivers_license' | 'nin' | 'voters_card';
  id_number: string;
  id_country: string;
  id_upload: string;
}

export interface UpgradePersonKycResponseData {
  status: string;
  message: string;
  data: PersonRecord;
}

// ...existing code...

export interface CreateBusinessData {
  (data: CreateBusinessRequestData): Promise<CreateBusinessResponseData>;
}

export interface CreateBusinessRequestData {
  owner_id?: string;
  name: string;
  business_type?: string;
  industry?: string;
  id_type?: string;
  id_number: string;
  id_country?: string;
  dof: string;
  contact_phone?: string;
  contact_email?: string;
  address: Address;
  service_information?: {
    estimated_annual_revenue?: number;
    expected_monthly_inflow?: number;
    financial_services_usage?: boolean;
    third_party_usage?: boolean;
  };
  documents?: DocumentItem[];
  beneficial_owners?: {
    person_id: string;
    share?: number;
  }[];
}

export interface CreateBusinessResponseData {
  status: boolean;
  message: string;
  data: Business;
}

export interface Business {
  id: string;
  owner_id?: string;
  name: string;
  business_type: string;
  industry: string;
  id_type: string;
  id_number: string;
  id_country: string;
  dof: string;
  contact_phone?: string;
  contact_email?: string;
  address: Address;
  service_information?: {
    estimated_annual_revenue: number;
    expected_monthly_inflow: number;
    financial_services_usage: boolean;
    third_party_usage: boolean;
  };
  documents?: DocumentItem[];
  beneficial_owners?: {
    person_id: string;
    share: number;
  }[];
  status: string;
  created_at: string;
  updated_at: string;
}

export interface FetchBusinessData {
  (business_id: string): Promise<FetchBusinessResponseData>;
}

export interface FetchBusinessResponseData {
  status: boolean;
  message: string;
  data: Business;
}

export interface ListBusinessesData {
  (data?: { page?: number; per_page?: number }): Promise<ListBusinessesResponseData>;
}

export interface ListBusinessesResponseData {
  status: boolean;
  message: string;
  data: Business[];
  meta?: {
    page: number;
    per_page: number;
    total: number;
  };
}

export interface CreateUboData {
  (business_id: string, data: CreateUboRequestData): Promise<CreateUboResponseData>;
}

export interface CreateUboRequestData {
  person_id: string;
  share: number;
}

export interface CreateUboResponseData {
  status: boolean;
  message: string;
  data: Ubo;
}

export interface Ubo {
  id: string;
  person_id: string;
  share: number;
  business_id: string;
}

export interface ListUbosData {
  (business_id: string, data?: { include?: string }): Promise<ListUbosResponseData>;
}

export interface ListUbosResponseData {
  status: boolean;
  message: string;
  data: Ubo[];
}

export interface FetchUboData {
  (business_id: string, ubo_id: string, data?: { include?: string }): Promise<FetchUboResponseData>;
}

export interface FetchUboResponseData {
  status: boolean;
  message: string;
  data: Ubo;
}

export interface DeleteUboData {
  (business_id: string, ubo_id: string): Promise<DeleteUboResponseData>;
}

export interface DeleteUboResponseData {
  status: boolean;
  message: string;
}

//DOCUMENTS

export interface CreateDocumentData {
  (data: CreateDocumentRequestData): Promise<CreateDocumentResponseData>;
}

export interface CreateDocumentRequestData {
  entity_type: 'person' | 'business';
  person_id?: string;
  business_id?: string;
  type: string;
  url: string;
  issuance_date?: string;
  expiry_date?: string;
}

export interface CreateDocumentResponseData {
  status: boolean;
  message: string;
  data: Document;
}

export interface Document {
  id: string;
  entity_type: string;
  person_id?: string;
  business_id?: string;
  type: string;
  url: string;
  issuance_date?: string;
  expiry_date?: string;
}

export interface Document {
  id: string;
  entity_type: string;
  person_id?: string;
  business_id?: string;
  type: string;
  url: string;
  file_type: string;
  issuance_date?: string;
  expiry_date?: string;
  is_deleted: boolean;
  created_at: string;
  updated_at: string;
}

export interface ListDocumentsData {
  (entity_type: string, entity_id: string): Promise<ListDocumentsResponseData>;
}

export interface ListDocumentsResponseData {
  status: boolean;
  message: string;
  data: Document[];
  meta?: any;
}

export interface DeleteDocumentData {
  (document_id: string): Promise<DeleteDocumentResponseData>;
}

export interface DeleteDocumentResponseData {
  status: boolean;
  message: string;
}

export interface BankAddress {
  address1?: string;
  address2?: string;
  city?: string;
  state?: string;
  country?: string;
  zip_code?: string;
  line1?: string;
  line2?: string;
  postal_code?: string;
  [key: string]: unknown;
}

export interface AccountRecord {
  id: string;
  holder_id: string;
  holder_type: string;
  label: string;
  account_name: string;
  account_number: string;
  routing_number?: string;
  routing_options?: {
    routing_number: string | null;
    supported_rails: string[];
  }[];
  bank_name: string;
  bank_code: string;
  bank_address: BankAddress;
  currency: string;
  balance: number;
  credit_pending: number;
  debit_pending: number;
  type: string;
  status: string;
  is_deleted: boolean;
  migration_meta?: {
    previous: null;
    next: string;
    balance_brought: string;
    balance_carried: string;
    balance_refunded: string;
  };

  created_at: string;
  updated_at: string;
}

export interface GetAccountResponseData {
  status: string;
  message: string;
  data: AccountRecord;
}

export interface FetchAccountData {
  (account_id: string): Promise<GetAccountResponseData>;
}

export interface UpdateBankAccountData {
  (account_id: string, data: UpdateBankAccountRequestData): Promise<UpdateBankAccountResponseData>;
}

export interface UpdateBankAccountRequestData {
  status: 'active' | 'inactive';
}

export interface UpdateBankAccountResponseData {
  status: string;
  message: string;
  data: {
    id: string;
    holder_id: string;
    holder_type: string;
    label: string;
    account_name: string;
    account_number: string;
    routing_number: string;
    iban: string;
    swift_code: string;
    check_number: string;
    bank_name: string;
    bank_code: string;
    bank_address: {
      beneficiary_address: object;
    };
    currency: string;
    currency_settlement: string;
    balance: number;
    credit_pending: number;
    debit_pending: number;
    block_expiry: string;
    autosweep_enabled: boolean;
    whitelist_enabled: boolean;
    type: string;
    kind: string;
    status: string;
    status_description: string;
    is_deleted: boolean;
    created_at: string;
    updated_at: string;
  };
  meta?: string;
}

export interface ListBankAccountsRequestData {
  page?: number;
  per_page?: number;
  from?: string;
  to?: string;
  settlement_currency?: 'USD' | 'NGN';
  currency?: 'USD' | 'NGN';
  label?: string;
  status?: 'active' | 'inactive';
  provider?: 'internal' | 'anchor';
  kind?: 'standard';
  type?: 'person' | 'business';
  holder_type?: 'person' | 'business';
  autosweep_enabled?: boolean;
}

export interface ListBankAccountsData {
  (data?: ListBankAccountsRequestData): Promise<ListBankAccountsResponseData>;
}

export interface ListBankAccountsResponseData {
  status: string;
  message: string;
  data: BankAccountRecord[];
  meta: {
    per_page: number;
    page: number;
    count_total: number;
    page_total: number;
    prev_page: boolean;
    next_page: boolean;
  };
}

export interface AddWhitelistAccountData {
  (account_id: string, data: Whitelist): Promise<AddWhitelistAccountResponseData>;
}

export interface AddWhitelistAccountResponseData {
  status: string;
  message: string;
  data: WhitelistAccount;
  meta?: string;
}

export interface WhitelistAccount {
  id: string;
  bank_id: string;
  account_id: string;
  account_number: string;
  account_name: string;
  created_at: string;
  updated_at: string;
}

export interface GetBankAccountResponseData {
  status: string;
  message: string;
  data: BankAccountRecord;
}

export interface ListWhitelistAccountsData {
  (account_id: string, data?: { page?: number; per_page?: number }): Promise<ListWhitelistAccountsResponseData>;
}

export interface ListWhitelistAccountsResponseData {
  status: string;
  message: string;
  data: WhitelistAccount[];
  meta?: string;
}

export interface BankAccountRecord {
  id: string;
  holder_id: string;
  holder_type: string;
  label: string;
  account_name: string;
  account_number: string;
  routing_number: string;
  bank_name: string;
  bank_code: string;
  bank_address: {
    city: string;
    country: string;
    line1: string;
    line2?: string;
    postal_code: string;
    state: string;
  };
  routing_options?: {
    routing_number: string | null;
    supported_rails: string[];
  }[];
  currency: string;
  balance: number;
  migration_meta?: {
    previous: null;
    next: string;
    balance_brought: string;
    balance_carried: string;
    balance_refunded: string;
  };
  credit_pending: number;
  debit_pending: number;
  type: string;
  status: string;
  is_deleted: boolean;
  created_at: string;
  updated_at: string;
}
export interface FetchBankAccountData {
  (account_id: string): Promise<GetBankAccountResponseData>;
}
export interface RemoveWhitelistAccountData {
  (account_id: string, item_id: string): Promise<RemoveWhitelistAccountResponseData>;
}

export interface RemoveWhitelistAccountResponseData {
  status: string;
  message: string;
  data: WhitelistAccount;
  meta?: string;
}

export interface ClearWhitelistAccountsData {
  (account_id: string): Promise<ClearWhitelistAccountsResponseData>;
}

export interface ClearWhitelistAccountsResponseData {
  status: string;
  message: string;
  data: string;
  meta?: string;
}

export interface DepositRecord {
  id: string;
  account_id: string;
  type: string;
  currency: string;
  amount: number;
  amount_settled: number;
  fee: number;
  status: string;
  created_at: string;
  updated_at: string;
  meta?: string;
}

export interface WebHookDepositRecord {
  account_id: string;
  amount: number;
  amount_settled: number;
  created_at: string;
  currency: string;
  fee: number;
  id: string;
  payer: {
    account_number: string;
    bank_name: string;
    name: string;
    routing_number: string;
    routing_type: string;
    trace_number: string;
  };
  status: string;
  type: string;
  updated_at: string;
}

export interface WebhookAccountCreditEvent {
  id: string;
  account_id: string;
  amount: number;
  balance_after: number;
  balance_before: number;
  bank_account: BankAccountRecord;
  created_at: string;
  currency: string;
  deposit: WebHookDepositRecord;
  deposit_id: string;
  description: string;
  kind: string;
  linked_transaction_id: string | null;
  payout_id: string | null;
  status: string;
  type: string;
  updated_at: string;
}
export interface FetchDepositResponseData {
  status: string;
  message: string;
  data: DepositRecord;
}

export interface FetchDepositData {
  (deposit_id: string): Promise<FetchDepositResponseData>;
}

export interface ListPeopleData {
  (data?: { page?: number; per_page?: number }): Promise<ListPeopleResponseData>;
}

export interface ListPeopleResponseData {
  status: string;
  message: string;
  data: PersonRecord[];
  meta?: {
    page: number;
    per_page: number;
    total: number;
    total_pages: number;
  };
}

export interface GraphCredentials {
  baseUrl: string;
  secretKey: string;
}

//CARD

export interface CreateCardRequestData {
  person_id?: string;
  business_id?: string;
  label: string;
  funding_amount: number;
  secure_settings?: {
    mobile: string;
    pin: string;
  };
}

export interface CreateCardResponseData {
  status: string;
  message: string;
  data: CardRecord;
  meta?: string;
}

export interface CardRecord {
  id: string;
  holder_id: string;
  holder_type: string;
  balance: number;
  currency: string;
  brand: string;
  label: string;
  cardholder_name: string;
  number_masked: string;
  number: string;
  exp_month: string;
  exp_year: string;
  cvv: string;
  pin: string;
  billing_address: any;
  is_deleted: boolean;
  status: string;
  event_transaction?: any;
  created_at: string;
  updated_at: string;
}

export interface CreateCardData {
  (data: CreateCardRequestData): Promise<CreateCardResponseData>;
}

export interface FetchCardData {
  (card_id: string, data?: { decrypt?: boolean }): Promise<FetchCardResponseData>;
}

export interface FetchCardResponseData {
  status: string;
  message: string;
  data: CardRecord;
  meta?: string;
}

export interface ListCardsData {
  (data?: { page?: number; per_page?: number }): Promise<ListCardsResponseData>;
}

export interface ListCardsResponseData {
  status: string;
  message: string;
  data: CardRecord[];
  meta: {
    per_page: number;
    page: number;
    count_total: number;
    page_total: number;
    prev_page: boolean;
    next_page: boolean;
  };
}

export interface FundCardRequestData {
  card_id: string;
  amount: number;
  custom_reference?: string;
}

export interface FundCardResponseData {
  status: string;
  message: string;
  data: TransactionRecord;
  meta?: string;
}

export interface FundCardData {
  (data: FundCardRequestData): Promise<FundCardResponseData>;
}

export interface WithdrawFundsRequestData {
  card_id: string;
  amount: number;
  custom_reference?: string;
}

export interface WithdrawFundsResponseData {
  status: string;
  message: string;
  data: TransactionRecord;
  meta?: string;
}

export interface WithdrawFundsData {
  (data: WithdrawFundsRequestData): Promise<WithdrawFundsResponseData>;
}

export interface FreezeCardRequestData {
  status: 'active' | 'inactive';
}

export interface FreezeCardResponseData {
  status: string;
  message: string;
  data: CardRecord;
  meta?: string;
}

export interface FreezeCardData {
  (card_id: string, data: FreezeCardRequestData): Promise<FreezeCardResponseData>;
}

export interface UpdateSecureSettingsRequestData {
  mobile?: string;
  pin?: string;
}

export interface UpdateSecureSettingsResponseData {
  status: string;
  message: string;
  data: CardRecord;
  meta?: string;
}

export interface UpdateSecureSettingsData {
  (card_id: string, data: UpdateSecureSettingsRequestData): Promise<UpdateSecureSettingsResponseData>;
}

export interface CloseCardData {
  (card_id: string): Promise<CloseCardResponseData>;
}

export interface CloseCardResponseData {
  status: string;
  message: string;
  data: CardRecord;
  meta?: string;
}

export interface MockCardChargeRequestData {
  card_id: string;
  amount: number;
}

export interface MockCardChargeResponseData {
  status: string;
  message: string;
  data: string;
  meta?: string;
}

export interface MockCardChargeData {
  (data: MockCardChargeRequestData): Promise<MockCardChargeResponseData>;
}

//WALLETS

export interface WalletAccountRecord {
  id: string;
  holder_id: string;
  holder_type: string;
  label: string;
  currency: string;
  balance: number;
  block_expiry: string;
  kind: string;
  status: string;
  is_deleted: boolean;
  created_at: string;
  updated_at: string;
}

export interface FetchWalletAccountData {
  (account_id: string): Promise<FetchWalletAccountResponseData>;
}

export interface FetchWalletAccountResponseData {
  status: string;
  message: string;
  data: WalletAccountRecord;
  meta?: string;
}

export interface ListWalletAccountsRequestData {
  page?: number;
  per_page?: number;
  from?: string;
  to?: string;
  currency?: 'USD' | 'NGN' | 'GBP' | 'EUR';
  status?: 'active' | 'inactive';
}

export interface ListWalletAccountsResponseData {
  status: string;
  message: string;
  data: WalletAccountRecord[];
  meta: {
    per_page: number;
    page: number;
    count_total: number;
    page_total: number;
    prev_page: boolean;
    next_page: boolean;
  };
}

export interface ListWalletAccountsData {
  (data?: ListWalletAccountsRequestData): Promise<ListWalletAccountsResponseData>;
}
//TRANSACTIONS

export interface TransactionRecord {
  id: string;
  organisation_id?: string;
  object_type?: string;
  card_id?: string;
  account_id: string;
  account_type?: string;
  kind: string;
  deposit_id: string;
  payout_id: string;
  conversion_id?: string;
  charge_id?: string;
  type: string;
  description: string;
  linked_transaction_id: string;
  custom_reference?: string;
  currency: string;
  amount: number;
  balance_before: string;
  balance_after: string;
  status: string;
  created_at: string;
  updated_at: string;
}

export interface FetchTransactionData {
  (transaction_id: string, data?: { include?: string }): Promise<FetchTransactionResponseData>;
}

export interface FetchTransactionResponseData {
  status: string;
  message: string;
  data: TransactionRecord;
  meta?: string;
}

export interface ListTransactionsRequestData {
  page?: number;
  per_page?: number;
  from?: string;
  to?: string;
  status?: string;
  currency?: 'USD' | 'NGN' | 'GBP' | 'EUR' | 'CNY' | 'KES';
  account_id?: string;
  card_id?: string;
  linked_transaction_id?: string;
  kind?: string;
  include?: string;
}

export interface ListTransactionsResponseData {
  status: string;
  message: string;
  data: TransactionRecord[];
  meta: {
    per_page: number;
    page: number;
    count_total: number;
    page_total: number;
    prev_page: boolean;
    next_page: boolean;
  };
}

export interface ListTransactionsData {
  (data?: ListTransactionsRequestData): Promise<ListTransactionsResponseData>;
}

//DEPOSITS

export interface ListDepositsRequestData {
  page?: number;
  per_page?: number;
}

export interface ListDepositsResponseData {
  status: string;
  message: string;
  data: DepositRecord[];
  meta: {
    per_page: number;
    page: number;
    count_total: number;
    page_total: number;
    prev_page: boolean;
    next_page: boolean;
  };
}

export interface ListDepositsData {
  (data?: ListDepositsRequestData): Promise<ListDepositsResponseData>;
}

export interface MockDepositRequestData {
  account_id: string;
  description: string;
  sender_name: string;
  amount: number;
}

export interface MockDepositResponseData {
  status: string;
  message: string;
  data: string;
  meta?: string;
}

export interface MockDepositData {
  (data: MockDepositRequestData): Promise<MockDepositResponseData>;
}

//RATES

export interface RatesRecord {
  'NGN-USD': number;
  'NGN-GBP': number;
  'NGN-EUR': number;
  'USD-NGN': number;
  'GBP-NGN': number;
  'EUR-NGN': number;
}

export interface FetchRatesData {
  (): Promise<FetchRatesResponseData>;
}

export interface FetchRatesResponseData {
  type: string;
  message: string;
  data: RatesRecord;
}

//PAYOUTS

export interface CreatePayoutDestinationRequestData {
  account_id: string;
  source_type: 'bank_account' | 'wallet_account';
  label: string;
  type: 'internal' | 'wire' | 'nip' | 'stablecoin';
  wire_type?: 'ach' | 'fedwire' | 'swift';
  destination_account_id?: string;
  destination_type?: 'bank_account' | 'wallet_account' | 'address';
  account_type?: 'personal' | 'business';
  bank_code?: string;
  account_number?: string;
  routing_number?: string;
  beneficiary_name?: string;
  beneficiary_address?: any;
  bank_name?: string;
  bank_address?: any;
  address_code?: string;
  address_network?: 'ERC20' | 'TRC20' | 'POL';
  currency?: 'USDC' | 'USDT';
}

export interface CreatePayoutDestinationResponseData {
  message: string;
  meta?: string;
  status: string;
  data: PayoutDestinationRecord;
}

export interface CreatePayoutDestinationData {
  (data: CreatePayoutDestinationRequestData): Promise<CreatePayoutDestinationResponseData>;
}

export interface PayoutDestinationRecord {
  id: string;
  account_id: string;
  destination_account_id: string | null;
  source_type: string;
  destination_type: string;
  label: string;
  type: string;
  currency?: string;
  wire_type: string | null;
  address_code?: string | null;
  address_network?: string | null;
  account_name: string | null;
  account_number: string | null;
  account_type: string | null;
  routing_number: string | null;
  routing_type: string | null;
  bank_id?: string | null;
  bank_name: string | null;
  bank_code?: string | null;
  bank_address: any;
  beneficiary_name: string | null;
  beneficiary_address: any;
  is_deleted: boolean;
  created_at: string;
  updated_at: string;
}

export interface FetchPayoutDestinationData {
  (destination_id: string): Promise<FetchPayoutDestinationResponseData>;
}

export interface FetchPayoutDestinationResponseData {
  status: string;
  message: string;
  data: PayoutDestinationRecord;
  meta?: string;
}

export interface ListPayoutDestinationsData {
  (): Promise<ListPayoutDestinationsResponseData>;
}

export interface ListPayoutDestinationsResponseData {
  status: string;
  message: string;
  data: PayoutDestinationRecord[];
  meta: {
    per_page: number;
    page: number;
    count_total: number;
    page_total: number;
    prev_page: boolean;
    next_page: boolean;
  };
}

export interface CreatePayoutRequestData {
  destination_id: string;
  amount: number;
  description: string;
  supporting_documents?: string[];
}

export interface CreatePayoutResponseData {
  status: string;
  message: string;
  data: {
    payout: PayoutRecord;
    transaction: TransactionRecord;
  };
  meta?: string;
}

export interface CreatePayoutData {
  (data: CreatePayoutRequestData): Promise<CreatePayoutResponseData>;
}

export interface PayoutRecord {
  id: string;
  account_id: string;
  destination_id: string;
  type: string;
  amount: number;
  fee: number;
  description: string;
  status: string;
  status_code: string;
  status_message: string;
  created_at: string;
  updated_at: string;
}

export interface FetchPayoutData {
  (payout_id: string): Promise<FetchPayoutResponseData>;
}

export interface FetchPayoutResponseData {
  status: string;
  message: string;
  data: PayoutRecord;
  meta?: string;
}

export interface ListPayoutsRequestData {
  page?: number;
  per_page?: number;
}

export interface ListPayoutsResponseData {
  status: string;
  message: string;
  data: PayoutRecord[];
  meta: {
    per_page: number;
    page: number;
    count_total: number;
    page_total: number;
    prev_page: boolean;
    next_page: boolean;
  };
}

export interface ListPayoutsData {
  (data?: ListPayoutsRequestData): Promise<ListPayoutsResponseData>;
}

//BANKS

export interface BankRecord {
  name: string;
  code: string;
  currency: string;
}

export interface ListBanksData {
  (): Promise<ListBanksResponseData>;
}

export interface ListBanksResponseData {
  status: string;
  message: string;
  data: BankRecord[];
  meta?: string;
}

export interface ResolvedAccountRecord {
  account_name: string;
  account_number: string;
  bank: any;
}

export interface ResolveBankAccountRequestData {
  currency: 'NGN';
  account_number: string;
  bank_code: string;
}

export interface ResolveBankAccountResponseData {
  status: string;
  message: string;
  data: ResolvedAccountRecord;
  meta?: string;
}

export interface ResolveBankAccountData {
  (data: ResolveBankAccountRequestData): Promise<ResolveBankAccountResponseData>;
}

export interface AddressRecord {
  id: string;
  holder_id: string;
  holder_type: string;
  label: string;
  code: string;
  currency: string;
  network: string;
  status: string;
  created_at: string;
  updated_at: string;
}

export interface CreateAddressRequestData {
  currency: 'USDT' | 'USDC';
  network: 'ERC20' | 'TRC20' | 'POL';
  label?: string;
}

export interface CreateAddressResponseData {
  status: string;
  message: string;
  data: AddressRecord;
  meta?: string;
}

export interface CreateAddressData {
  (data: CreateAddressRequestData): Promise<CreateAddressResponseData>;
}

export interface FetchAddressData {
  (address_id: string): Promise<FetchAddressResponseData>;
}

export interface FetchAddressResponseData {
  status: string;
  message: string;
  data: AddressRecord;
  meta?: string;
}

export interface ListAddressesRequestData {
  page?: number;
  per_page?: number;
  from?: string;
  to?: string;
  holder_type?: 'person' | 'business';
  currency?: 'USD' | 'NGN';
  status?: 'active' | 'inactive';
}

export interface ListAddressesResponseData {
  status: string;
  message: string;
  data: AddressRecord[];
  meta: {
    per_page: number;
    page: number;
    count_total: number;
    page_total: number;
    prev_page: boolean;
    next_page: boolean;
    status: string;
  };
}

export interface ListAddressesData {
  (data?: ListAddressesRequestData): Promise<ListAddressesResponseData>;
}

export interface CreateConversionRequestData {
  currency_source: 'USD' | 'NGN';
  currency_destination: 'NGN' | 'USD';
  amount_source: number;
}

export interface CreateConversionResponseData {
  status: string;
  message: string;
  data: {
    conversion: ConversionRecord;
    transaction: TransactionRecord;
  };
  meta?: string;
}
export interface ConversionRecord {
  id: string;
  source_account_id: string;
  destination_account_id: string;
  source_type: string;
  destination_type: string;
  currency_source: string;
  currency_destination: string;
  amount_source: number;
  amount_destination: number;
  rate: number;
  status: string;
  created_at: string;
  updated_at: string;
}
export interface CreateConversionData {
  (data: CreateConversionRequestData): Promise<CreateConversionResponseData>;
}

export interface FetchConversionData {
  (conversion_id: string): Promise<FetchConversionResponseData>;
}

export interface FetchConversionResponseData {
  status: string;
  message: string;
  data: ConversionRecord;
  meta?: string;
}

export interface WebhookPayoutTransactionEvent {
  id: string;
  account_id: string;
  account_type: string;
  amount: number;
  balance_after: number;
  balance_before: number;
  card_id: string | null;
  charge_id: string | null;
  conversion_id: string | null;
  created_at: string;
  currency: string;
  custom_reference: string | null;
  deposit_id: string | null;
  description: string;
  kind: string;
  linked_transaction_id: string | null;
  object_type: string;
  organisation_id: string;
  payout_id: string;
  status: string;
  type: string;
  updated_at: string;
}

export interface WebhookCardTransactionEvent {
  id: string;
  account_id: string | null;
  account_type: string | null;
  amount: number;
  balance_after: number;
  balance_before: number;
  card_id: string;
  charge_id: string;
  conversion_id: string | null;
  created_at: string;
  currency: string;
  custom_reference: string | null;
  deposit_id: string | null;
  description: string;
  kind: string;
  linked_transaction_id: string | null;
  object_type: string;
  organisation_id: string;
  payout_id: string | null;
  status: string;
  type: string;
  updated_at: string;
  card: CardRecord;
}
