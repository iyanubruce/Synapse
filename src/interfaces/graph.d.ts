export interface Address {
  line1: string;
  line2?: string;
  city: string;
  state: string;
  country: string;
  postal_code: string;
}

export interface BackgroundInformation {
  employment_status?: 'employed' | 'self_employed' | 'unemployed' | 'student' | 'retired';
  occupation?: string;
  primary_purpose?: 'business' | 'personal' | 'salary' | 'freelance';
  source_of_funds?: 'salary' | 'savings' | 'business' | 'freelance' | 'investment' | 'government_benefits' | 'pension';
  expected_monthly_inflow?: number;
}

export interface DocumentItem {
  // more
  type: 'passport' | 'drivers_license' | 'national_id' | 'voters_card' | 'utility_bill' | 'bank_statement' | 'residence_permit';
  url: string;
  issue_date?: string;
  expiry_date?: string;
}

export interface CreatePersonRequestData {
  name_first: string;
  name_last: string;
  name_other: string;
  phone: string;
  email: string;
  dob: string;
  id_type: 'passport' | 'drivers_license' | 'national_id' | 'voters_card';
  id_number: string;
  id_country: string;
  bank_id_number: string;
  kyc_level: 'preliminary' | 'basic';
  address: Address;
  background_information: BackgroundInformation;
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
  currency: AccountCurrency;
  autosweep_enabled?: boolean;
  whitelist_enabled?: boolean;
  whitelist?: Whitelist;
}

export interface VirtualAccountRecord {
  id: string;
  holder_id: string;
  holder_type: string;
  label: string;
  account_name: string;
  account_number: string;
  routing_number: string;
  bank_name: string;
  bank_code: string;
  bank_address: string;
  currency: string;
  balance: number;
  credit_pending: number;
  debit_pending: number;
  type: string;
  status: string;
  is_deleted: boolean;
  created_at: string;
  updated_at: string;
  meta?: string;
}

export interface CreateAccountResponseData {
  status: string;
  message: string;
  data: VirtualAccountRecord;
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
  address_line1: string;
  address_city: string;
  address_state: string;
  address_country: string;
  status: string;
  kyc_status: string;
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
  (person_id: string): Promise<FetchPersonDataResponseData>;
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
  (person_id: string, data?: UpdatePersonRequest): Promise<Partial<FetchPersonDataResponseData>>;
}

export interface BankAddress {
  address1?: string;
  address2?: string;
  city?: string;
  state?: string;
  country?: string;
  zip_code?: string;
  [key: string]: unknown;
}

export interface AccountRecord {
  id: string;
  holder_id: string;
  holder_type: string;
  label: string;
  account_name: string;
  account_number: string;
  routing_number: string;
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

export interface BankAddress {
  city: string;
  country: string;
  line1: string;
  line2: string;
  postal_code: string;
  state: string;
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
  swift_code: string;
  bank_address: BankAddress;
  currency: string;
  balance: number;
  credit_pending: number;
  debit_pending: number;
  type: string;
  status: string;
  is_deleted: boolean;
  created_at: string;
  updated_at: string;
  message: string;
  meta: string;
}

export interface GetBankAccountResponseData {
  status: string;
  message: string;
  data: BankAccountRecord;
}

export interface FetchBankAccountData {
  (account_id: string): Promise<GetBankAccountResponseData>;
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

export interface FetchDepositResponseData {
  status: string;
  message: string;
  data: DepositRecord;
}

export interface FetchDepositData {
  (deposit_id: string): Promise<FetchDepositResponseData>;
}

export interface GraphCredentials {
  baseUrl: string;
  secretKey: string;
}
