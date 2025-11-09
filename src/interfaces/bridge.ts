//WALLETS

export interface BridgeWalletRecord {
  id: string;
  chain: 'base' | 'ethereum' | 'solana';
  address: string;
  created_at: string;
  updated_at: string;
}

export interface ListBridgeWalletsRequestData {
  limit?: number;
  starting_after?: string;
  ending_before?: string;
}

export interface ListBridgeWalletsResponseData {
  count: number;
  data: BridgeWalletRecord[];
}

export interface ListBridgeWalletsData {
  (data?: ListBridgeWalletsRequestData): Promise<ListBridgeWalletsResponseData>;
}
export interface BalanceRecord {
  balance: string;
  currency: 'usdb' | 'usdc' | 'usdt' | 'dai' | 'usd' | 'pyusd';
  chain: 'base' | 'ethereum' | 'solana';
  contract_address: string | null;
}

export interface GetTotalBalancesData {
  (): Promise<BalanceRecord[]>;
}

export interface GetTotalBalancesResponseData extends Array<BalanceRecord> {}

export interface TransactionHistoryRecord {
  amount: string;
  developer_fee: string;
  created_at: string;
  updated_at: string;
  customer_id: string;
  source: {
    payment_rail: string;
    currency: string;
  };
  destination: {
    payment_rail: string;
    currency: string;
  };
}

export interface GetTransactionHistoryRequestData {
  limit?: number;
  updated_after_ms?: number;
  updated_before_ms?: number;
}

export interface GetTransactionHistoryResponseData {
  count: number;
  data: TransactionHistoryRecord[];
}

export interface GetTransactionHistoryData {
  (bridgeWalletID: string, data?: GetTransactionHistoryRequestData): Promise<GetTransactionHistoryResponseData>;
}

export interface GetCustomerWalletsData {
  (customerID: string, data?: ListBridgeWalletsRequestData): Promise<ListBridgeWalletsResponseData>;
}

export interface CreateBridgeWalletRequestData {
  chain: 'base' | 'ethereum' | 'solana';
}

export interface CreateBridgeWalletResponseData extends BridgeWalletRecord {}

export interface CreateBridgeWalletData {
  (customerID: string, data: CreateBridgeWalletRequestData, idempotencyKey: string): Promise<CreateBridgeWalletResponseData>;
}

export interface BridgeWalletRecord {
  id: string;
  chain: 'base' | 'ethereum' | 'solana';
  address: string;
  created_at: string;
  updated_at: string;
  balances?: BalanceRecord[];
}

export interface GetBridgeWalletData {
  (customerID: string, bridgeWalletID: string): Promise<GetBridgeWalletResponseData>;
}

export interface GetBridgeWalletResponseData extends BridgeWalletRecord {}

//CUSTOMERS

export interface CustomerRecord {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  status:
    | 'active'
    | 'awaiting_questionnaire'
    | 'awaiting_ubo'
    | 'incomplete'
    | 'not_started'
    | 'offboarded'
    | 'paused'
    | 'rejected'
    | 'under_review';
  capabilities: {
    payin_crypto: 'pending' | 'active' | 'inactive' | 'rejected';
    payout_crypto: 'pending' | 'active' | 'inactive' | 'rejected';
    payin_fiat: 'pending' | 'active' | 'inactive' | 'rejected';
    payout_fiat: 'pending' | 'active' | 'inactive' | 'rejected';
  };
  future_requirements_due: 'id_verification'[];
  requirements_due: ('external_account' | 'id_verification')[];
  created_at: string;
  updated_at: string;
  rejection_reasons: {
    developer_reason: string;
    reason: string;
    created_at: string;
  }[];
  has_accepted_terms_of_service: boolean;
  endorsements: {
    name: 'base' | 'sepa' | 'spei' | 'cards';
    status: 'incomplete' | 'approved' | 'revoked';
    additional_requirements?: ('kyc_approval' | 'tos_acceptance' | 'kyc_with_proof_of_address' | 'tos_v2_acceptance')[];
    requirements?: {
      complete: string[];
      pending: string[];
      missing: any;
      issues: any[];
    };
  }[];
}

export interface GetAllCustomersRequestData {
  starting_after?: string;
  ending_before?: string;
  limit?: number;
  email?: string;
}

export interface GetAllCustomersResponseData {
  count: number;
  data: CustomerRecord[];
}

export interface GetAllCustomersData {
  (data?: GetAllCustomersRequestData): Promise<GetAllCustomersResponseData>;
}

export interface CreateCustomerRequestData {
  type: 'individual';
  first_name?: string;
  middle_name?: string;
  last_name?: string;
  transliterated_first_name?: string;
  transliterated_middle_name?: string;
  transliterated_last_name?: string;
  email?: string;
  phone?: string;
  residential_address?: {
    street_line_1: string;
    street_line_2?: string;
    city: string;
    subdivision?: string;
    postal_code?: string;
    country: string;
  };
  transliterated_residential_address?: {
    street_line_1: string;
    street_line_2?: string;
    city: string;
    subdivision?: string;
    postal_code?: string;
    country: string;
  };
  birth_date?: string;
  signed_agreement_id?: string;
  endorsements?: ('base' | 'sepa' | 'spei' | 'cards')[];
  account_purpose?:
    | 'charitable_donations'
    | 'ecommerce_retail_payments'
    | 'investment_purposes'
    | 'operating_a_company'
    | 'other'
    | 'payments_to_friends_or_family_abroad'
    | 'personal_or_living_expenses'
    | 'protect_wealth'
    | 'purchase_goods_and_services'
    | 'receive_payment_for_freelancing'
    | 'receive_salary';
  account_purpose_other?: string;
  employment_status?: 'employed' | 'homemaker' | 'retired' | 'self_employed' | 'student' | 'unemployed';
  expected_monthly_payments_usd?: '0_4999' | '5000_9999' | '10000_49999' | '50000_plus';
  acting_as_intermediary?: boolean;
  most_recent_occupation?: string;
  source_of_funds?:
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
  nationality?: string;
  verified_govid_at?: string;
  verified_selfie_at?: string;
  completed_customer_safety_check_at?: string;
  identifying_information?: {
    type: string;
    issuing_country: string;
    number?: string;
    description?: string;
    expiration?: string;
    image_front?: string;
    image_back?: string;
  }[];
  documents?: {
    purposes: string[];
    file: string;
    description?: string;
  }[];
}

export interface CreateCustomerResponseData extends CustomerRecord {}

export interface CreateCustomerData {
  (data: CreateCustomerRequestData): Promise<CreateCustomerResponseData>;
}

export interface GetCustomerData {
  (customerID: string): Promise<GetCustomerResponseData>;
}

export interface GetCustomerResponseData extends CustomerRecord {}

export interface UpdateCustomerRequestData {
  type?: 'individual';
  first_name?: string;
  middle_name?: string;
  last_name?: string;
  transliterated_first_name?: string;
  transliterated_middle_name?: string;
  transliterated_last_name?: string;
  email?: string;
  phone?: string;
  residential_address?: {
    street_line_1: string;
    street_line_2?: string;
    city: string;
    subdivision?: string;
    postal_code?: string;
    country: string;
  };
  transliterated_residential_address?: {
    street_line_1: string;
    street_line_2?: string;
    city: string;
    subdivision?: string;
    postal_code?: string;
    country: string;
  };
  birth_date?: string;
  signed_agreement_id?: string;
  endorsements?: ('base' | 'sepa' | 'spei' | 'cards')[];
  account_purpose?:
    | 'charitable_donations'
    | 'ecommerce_retail_payments'
    | 'investment_purposes'
    | 'operating_a_company'
    | 'other'
    | 'payments_to_friends_or_family_abroad'
    | 'personal_or_living_expenses'
    | 'protect_wealth'
    | 'purchase_goods_and_services'
    | 'receive_payment_for_freelancing'
    | 'receive_salary';
  account_purpose_other?: string;
  employment_status?: 'employed' | 'homemaker' | 'retired' | 'self_employed' | 'student' | 'unemployed';
  expected_monthly_payments_usd?: '0_4999' | '5000_9999' | '10000_49999' | '50000_plus';
  acting_as_intermediary?: boolean;
  most_recent_occupation?: string;
  source_of_funds?:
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
  nationality?: string;
  verified_govid_at?: string;
  verified_selfie_at?: string;
  completed_customer_safety_check_at?: string;
  identifying_information?: {
    type: string;
    issuing_country: string;
    number?: string;
    description?: string;
    expiration?: string;
    image_front?: string;
    image_back?: string;
  }[];
  documents?: {
    purposes: string[];
    file: string;
    description?: string;
  }[];
}

export interface UpdateCustomerResponseData extends CustomerRecord {}

export interface UpdateCustomerData {
  (customerID: string, data: UpdateCustomerRequestData): Promise<UpdateCustomerResponseData>;
}

export interface DeleteCustomerData {
  (customerID: string): Promise<DeleteCustomerResponseData>;
}

export interface DeleteCustomerResponseData extends CustomerRecord {}

export interface AssociatedPersonRecord {
  id: string;
  created_at: number;
  updated_at: number;
  email: string;
  first_name: string;
  last_name: string;
  has_ownership: boolean;
  has_control: boolean;
  is_signer: boolean;
  title: string;
  attested_ownership_structure_at: string;
  relationship_established_at: string;
}

export interface GetAssociatedPersonsBusinessCustomerData {
  (customerID: string): Promise<GetAssociatedPersonsBusinessCustomerResponseData>;
}

export interface GetAssociatedPersonsBusinessCustomerResponseData {
  data: AssociatedPersonRecord[];
}

export interface CreateAssociatedPersonBusinessCustomerRequestData {
  first_name: string;
  last_name: string;
  email: string;
  residential_address: {
    street_line_1: string;
    city: string;
    country: string;
    street_line_2?: string;
    subdivision?: string;
    postal_code?: string;
  };
  birth_date: string;
  has_ownership: boolean;
  has_control: boolean;
  is_signer: boolean;
  identifying_information: {
    type: string;
    issuing_country: string;
    number?: string;
    description?: string;
    expiration?: string;
    image_front?: string;
    image_back?: string;
  }[];
  middle_name?: string;
  transliterated_first_name?: string;
  transliterated_middle_name?: string;
  transliterated_last_name?: string;
  phone?: string;
  transliterated_residential_address?: {
    street_line_1: string;
    city: string;
    country: string;
    street_line_2?: string;
    subdivision?: string;
    postal_code?: string;
  };
  is_director?: boolean;
  title?: string;
  ownership_percentage?: number;
  attested_ownership_structure_at?: string;
  relationship_established_at?: string;
  verified_govid_at?: string;
  verified_selfie_at?: string;
  completed_customer_safety_check_at?: string;
  documents?: {
    purposes: string[];
    file: string;
    description?: string;
  }[];
}

export interface CreateAssociatedPersonBusinessCustomerResponseData extends AssociatedPersonRecord {}

export interface CreateAssociatedPersonBusinessCustomerData {
  (
    customerID: string,
    data: CreateAssociatedPersonBusinessCustomerRequestData,
    idempotencyKey: string
  ): Promise<CreateAssociatedPersonBusinessCustomerResponseData>;
}

export interface GetAssociatedPersonData {
  (customerID: string, associatedPersonID: string): Promise<GetAssociatedPersonResponseData>;
}

export interface GetAssociatedPersonResponseData extends AssociatedPersonRecord {}

export interface UpdateAssociatedPersonRequestData {
  first_name: string;
  last_name: string;
  email: string;
  residential_address: {
    street_line_1: string;
    city: string;
    country: string;
    street_line_2?: string;
    subdivision?: string;
    postal_code?: string;
  };
  birth_date: string;
  has_ownership: boolean;
  has_control: boolean;
  is_signer: boolean;
  identifying_information: {
    type: string;
    issuing_country: string;
    number?: string;
    description?: string;
    expiration?: string;
    image_front?: string;
    image_back?: string;
  }[];
  middle_name?: string;
  transliterated_first_name?: string;
  transliterated_middle_name?: string;
  transliterated_last_name?: string;
  phone?: string;
  transliterated_residential_address?: {
    street_line_1: string;
    city: string;
    country: string;
    street_line_2?: string;
    subdivision?: string;
    postal_code?: string;
  };
  is_director?: boolean;
  title?: string;
  ownership_percentage?: number;
  attested_ownership_structure_at?: string;
  relationship_established_at?: string;
  verified_govid_at?: string;
  verified_selfie_at?: string;
  completed_customer_safety_check_at?: string;
  documents?: {
    purposes: string[];
    file: string;
    description?: string;
  }[];
}

export interface UpdateAssociatedPersonResponseData extends AssociatedPersonRecord {}

export interface UpdateAssociatedPersonData {
  (
    customerID: string,
    associatedPersonID: string,
    data: UpdateAssociatedPersonRequestData
  ): Promise<UpdateAssociatedPersonResponseData>;
}

export interface DeleteAssociatedPersonData {
  (customerID: string, associatedPersonID: string): Promise<DeleteAssociatedPersonResponseData>;
}

export interface DeleteAssociatedPersonResponseData extends AssociatedPersonRecord {}

export interface GetTosAcceptanceLinkData {
  (customerID: string): Promise<GetTosAcceptanceLinkResponseData>;
}

export interface GetTosAcceptanceLinkResponseData {
  url: string;
}

export interface GetKycLinkRequestData {
  endorsement?: 'sepa' | 'spei' | 'cards';
  redirect_uri?: string;
}

export interface GetKycLinkResponseData {
  url: string;
}

export interface GetKycLinkData {
  (customerID: string, data?: GetKycLinkRequestData): Promise<GetKycLinkResponseData>;
}

export interface TransferRecord {
  id: string;
  client_reference_id?: string;
  state:
    | 'awaiting_funds'
    | 'funds_received'
    | 'payment_submitted'
    | 'payment_processed'
    | 'in_review'
    | 'kyc_required'
    | 'kyc_in_review'
    | 'developer_kyb_required'
    | 'canceled'
    | 'error'
    | 'returned'
    | 'refunded'
    | 'undeliverable';
  on_behalf_of: string;
  amount: string;
  developer_fee: string;
  source: {
    currency: 'dai' | 'eur' | 'eurc' | 'mxn' | 'pyusd' | 'usd' | 'usdb' | 'usdc' | 'usdt';
    payment_rail:
      | 'ach'
      | 'wire'
      | 'ach_push'
      | 'ach_same_day'
      | 'arbitrum'
      | 'avalanche_c_chain'
      | 'base'
      | 'bridge_wallet'
      | 'ethereum'
      | 'optimism'
      | 'polygon'
      | 'sepa'
      | 'solana'
      | 'spei'
      | 'stellar'
      | 'swift'
      | 'tron';
    payment_scheme?: 'reversed_payment' | 'sepa_credit' | 'sepa_instant';
    external_account_id?: string;
    omad?: string;
    imad?: string;
    bank_beneficiary_name?: string;
    bank_beneficiary_address?: string;
    bank_routing_number?: string;
    bank_name?: string;
    originator_name?: string;
    originator_address?: string;
    wire_message?: string;
    bridge_wallet_id?: string;
    sender_name?: string;
    sender_bank_routing_number?: string;
    description?: string;
    tracking_number?: string;
    transaction_id?: string;
    from_address?: string;
  };
  destination: {
    currency: 'dai' | 'eur' | 'eurc' | 'mxn' | 'pyusd' | 'usd' | 'usdb' | 'usdc' | 'usdt';
    payment_rail:
      | 'ach'
      | 'wire'
      | 'ach_push'
      | 'ach_same_day'
      | 'arbitrum'
      | 'avalanche_c_chain'
      | 'base'
      | 'ethereum'
      | 'fiat_deposit_return'
      | 'optimism'
      | 'polygon'
      | 'sepa'
      | 'solana'
      | 'spei'
      | 'stellar'
      | 'swift'
      | 'tron';
    external_account_id?: string;
    bridge_wallet_id?: string;
    omad?: string;
    imad?: string;
    trace_number?: string;
    wire_message?: string;
    sepa_reference?: string;
    swift_reference?: string;
    spei_reference?: string;
    reference?: string;
    swift_charges?: 'our' | 'sha';
    ach_reference?: string;
    uetr?: string;
    blockchain_memo?: string;
    deposit_id?: string;
    tracking_number?: string;
    transaction_id?: string;
    sending_institution_name?: string;
    to_address?: string;
  };
  receipt: {
    initial_amount: string;
    developer_fee: string;
    exchange_fee: string;
    subtotal_amount: string;
    remaining_prefunded_balance?: string;
    gas_fee?: string;
    final_amount?: string;
    source_tx_hash?: any;
    destination_tx_hash?: any;
    exchange_rate?: any;
    url?: string;
  };
  created_at: string;
  updated_at: string;
  developer_fee_percent?: string;
  source_deposit_instructions?: {
    payment_rail:
      | 'ach'
      | 'wire'
      | 'ach_push'
      | 'ach_same_day'
      | 'arbitrum'
      | 'avalanche_c_chain'
      | 'base'
      | 'ethereum'
      | 'optimism'
      | 'polygon'
      | 'solana'
      | 'spei'
      | 'stellar';
    amount: string;
    currency: 'usdb' | 'usdc' | 'usdt' | 'dai' | 'usd' | 'pyusd';
    from_address?: string;
    to_address?: string;
    deposit_message?: string;
    bank_name?: string;
    bank_address?: string;
    bank_routing_number?: string;
    bank_account_number?: string;
    bank_beneficiary_name?: string;
    bank_beneficiary_address?: string;
    iban?: string;
    bic?: string;
    clabe?: string;
    account_holder_name?: string;
    blockchain_memo?: string;
  };
  return_details?: {
    reason?: string;
    refund_reference_id?: string;
  };
}

export interface GetAllTransfersRequestData {
  limit?: number;
  starting_after?: string;
  ending_before?: string;
  tx_hash?: string;
  updated_after_ms?: number;
  updated_before_ms?: number;
  state?:
    | 'awaiting_funds'
    | 'funds_received'
    | 'payment_submitted'
    | 'payment_processed'
    | 'in_review'
    | 'kyc_required'
    | 'kyc_in_review'
    | 'developer_kyb_required'
    | 'canceled'
    | 'error'
    | 'returned'
    | 'refunded'
    | 'undeliverable';
}

export interface GetAllTransfersResponseData {
  count: number;
  data: TransferRecord[];
}

export interface GetAllTransfersData {
  (customerID: string, data?: GetAllTransfersRequestData): Promise<GetAllTransfersResponseData>;
}

export interface ListStaticTemplatesRequestData {
  limit?: number;
  starting_after?: string;
  ending_before?: string;
}

export interface ListStaticTemplatesResponseData {
  count: number;
  data: TransferRecord[];
}

export interface ListStaticTemplatesData {
  (customerID: string, data?: ListStaticTemplatesRequestData): Promise<ListStaticTemplatesResponseData>;
}

export interface CreateTosLinkData {
  (idempotencyKey: string): Promise<CreateTosLinkResponseData>;
}

export interface CreateTosLinkResponseData {
  data: {
    url: string;
  };
}

//EXTERNAL ACCOUNTS

export interface ExternalAccountRecord {
  id: string;
  customer_id: string;
  currency: 'usd' | 'eur' | 'mxn';
  account_owner_name: string;
  account_type: 'us' | 'iban' | 'swift' | 'clabe' | 'pix';
  account?: {
    routing_number: string;
    last_4: string;
    checking_or_savings?: 'checking' | 'savings';
  };
  created_at: string;
  updated_at: string;
  active: boolean;
  bank_name?: string;
  last_4?: string;
  iban?: {
    country: string;
    last_4: string;
    bic?: string;
  };
  swift?: {
    account: any;
    address: any;
    category: string;
    purpose_of_funds: string[];
    short_business_description: string;
  };
  clabe?: {
    last_4: string;
  };
  pix?: {
    last_4: string;
  };
  account_owner_type?: 'individual' | 'business';
  first_name?: string;
  last_name?: string;
  business_name?: string;
  address?: any;
  beneficiary_address_valid?: boolean;
}

export interface ListExternalAccountsRequestData {
  limit?: number;
  starting_after?: string;
  ending_before?: string;
}

export interface ListExternalAccountsResponseData {
  data: ExternalAccountRecord[];
}

export interface ListExternalAccountsData {
  (customerID: string, data?: ListExternalAccountsRequestData): Promise<ListExternalAccountsResponseData>;
}

export interface CreateExternalAccountRequestData {
  currency?: 'usd' | 'eur' | 'mxn';
  bank_name?: string;
  account_owner_name: string;
  account_type?: 'us' | 'iban' | 'swift' | 'clabe' | 'pix';
  account?: {
    account_number: string;
    routing_number: string;
    checking_or_savings?: 'checking' | 'savings';
  };
  account_number?: string;
  routing_number?: string;
  iban?: {
    account_number: string;
    country: string;
    bic?: string;
  };
  swift?: {
    account: {
      account_number: string;
      country: string;
      bic?: string;
    };
    address: any;
    category: string;
    purpose_of_funds: string[];
    short_business_description: string;
  };
  clabe?: {
    account_number: string;
  };
  pix?: {
    pix_key: string;
    document_number?: string;
  };
  account_owner_type?: 'individual' | 'business';
  first_name?: string;
  last_name?: string;
  business_name?: string;
  address?: {
    street_line_1: string;
    city: string;
    country: string;
    street_line_2?: string;
    state?: string;
    postal_code?: string;
  };
}

export interface CreateExternalAccountResponseData extends ExternalAccountRecord {}

export interface CreateExternalAccountData {
  (
    customerID: string,
    data: CreateExternalAccountRequestData,
    idempotencyKey: string
  ): Promise<CreateExternalAccountResponseData>;
}

export interface GetExternalAccountData {
  (customerID: string, externalAccountID: string): Promise<GetExternalAccountResponseData>;
}

export interface GetExternalAccountResponseData extends ExternalAccountRecord {}

export interface UpdateExternalAccountRequestData {
  address: {
    street_line_1: string;
    city: string;
    country: string;
    street_line_2?: string;
    state?: string;
    postal_code?: string;
  };
  account?: {
    checking_or_savings?: 'checking' | 'savings';
    routing_number?: any;
  };
}

export interface UpdateExternalAccountResponseData extends ExternalAccountRecord {}

export interface UpdateExternalAccountData {
  (
    customerID: string,
    externalAccountID: string,
    data: UpdateExternalAccountRequestData
  ): Promise<UpdateExternalAccountResponseData>;
}

export interface DeleteExternalAccountData {
  (customerID: string, externalAccountID: string): Promise<DeleteExternalAccountResponseData>;
}

export interface DeleteExternalAccountResponseData extends ExternalAccountRecord {}

export interface ReactivateExternalAccountData {
  (customerID: string, externalAccountID: string, idempotencyKey: string): Promise<ReactivateExternalAccountResponseData>;
}

export interface ReactivateExternalAccountResponseData extends ExternalAccountRecord {}

export interface ListAllExternalAccountsRequestData {
  limit?: number;
  starting_after?: string;
  ending_before?: string;
}

export interface ListAllExternalAccountsResponseData {
  data: ExternalAccountRecord[];
  count: number;
}

export interface ListAllExternalAccountsData {
  (data?: ListAllExternalAccountsRequestData): Promise<ListAllExternalAccountsResponseData>;
}

//PLAID
export interface CreatePlaidLinkResponseData {
  link_token: string;
  link_token_expires_at: string;
  callback_url: string;
}

export interface CreatePlaidLinkData {
  (customerID: string, idempotencyKey: string): Promise<CreatePlaidLinkResponseData>;
}

export interface ExchangePlaidPublicTokenRequestData {
  public_token: string;
}

export interface ExchangePlaidPublicTokenResponseData {
  message: string;
}

export interface ExchangePlaidPublicTokenData {
  (link_token: string, data: ExchangePlaidPublicTokenRequestData): Promise<ExchangePlaidPublicTokenResponseData>;
}

//TRANSFERS

export interface TransferSummary {
  summary: string;
  value: TransferRecord;
}

export interface ListAllTransfersResponseData {
  count: number;
  data: TransferSummary[];
}

export interface ListAllTransfersData {
  (): Promise<ListAllTransfersResponseData>;
}

export interface GetTransferData {
  (transferID: string): Promise<GetTransferResponseData>;
}

export interface GetTransferResponseData extends TransferRecord {}

export interface UpdateTransferRequestData {
  amount?: string;
  developer_fee?: string;
  developer_fee_percent?: string;
}

export interface UpdateTransferResponseData extends TransferRecord {}

export interface UpdateTransferData {
  (transferID: string, data: UpdateTransferRequestData): Promise<UpdateTransferResponseData>;
}

export interface DeleteTransferData {
  (transferID: string): Promise<void>;
}

export interface ListAllStaticTemplatesResponseData {
  count: number;
  data: TransferSummary[];
}

export interface ListAllStaticTemplatesData {
  (): Promise<ListAllStaticTemplatesResponseData>;
}

export interface PrefundedAccountRecord {
  id: string;
  available_balance: string;
  currency: 'usd';
  name: string;
  created_at: string;
  updated_at: string;
}

export interface ListPrefundedAccountsResponseData {
  data: PrefundedAccountRecord[];
}

export interface ListPrefundedAccountsData {
  (): Promise<ListPrefundedAccountsResponseData>;
}

export interface GetPrefundedAccountData {
  (prefundedAccountID: string): Promise<GetPrefundedAccountResponseData>;
}

export interface GetPrefundedAccountResponseData extends PrefundedAccountRecord {}

export interface PrefundedAccountHistoryRecord {
  id: string;
  amount: string;
  available_balance: string;
  currency: 'usd';
  name: string;
  type: 'funding' | 'refunded transfer';
  created_at: string;
  withdrawal_id?: string;
  deposit_id?: string;
}

export interface ListPrefundedAccountHistoryRequestData {
  limit?: number;
  starting_after?: string;
  ending_before?: string;
}

export interface ListPrefundedAccountHistoryResponseData {
  count: number;
  data: PrefundedAccountHistoryRecord[];
}

export interface ListPrefundedAccountHistoryData {
  (prefundedAccountID: string, data?: ListPrefundedAccountHistoryRequestData): Promise<ListPrefundedAccountHistoryResponseData>;
}

export interface LiquidationAddressRecord {
  id: string;
  currency: 'usdb' | 'usdc' | 'usdt' | 'dai' | 'pyusd' | 'eurc' | 'any';
  chain: 'arbitrum' | 'avalanche_c_chain' | 'base' | 'ethereum' | 'optimism' | 'polygon' | 'solana' | 'stellar' | 'tron' | 'evm';
  customer_id: string;
  external_account_id: string;
  destination_payment_rail:
    | 'ach'
    | 'wire'
    | 'ach_push'
    | 'ach_same_day'
    | 'arbitrum'
    | 'avalanche_c_chain'
    | 'base'
    | 'ethereum'
    | 'fiat_deposit_return'
    | 'optimism'
    | 'polygon'
    | 'sepa'
    | 'solana'
    | 'spei'
    | 'stellar'
    | 'swift'
    | 'tron';
  destination_currency: 'dai' | 'eur' | 'eurc' | 'mxn' | 'pyusd' | 'usd' | 'usdb' | 'usdc' | 'usdt';
  address: string;
  created_at: string;
  updated_at: string;
  prefunded_account_id?: string;
  custom_developer_fee_percent?: string | null;
  global_developer_fee_percent?: {
    percent: string;
  };
  destination_wire_message?: string;
  destination_sepa_reference?: string;
  destination_spei_reference?: string;
  destination_ach_reference?: string;
  destination_address?: string;
  destination_blockchain_memo?: string;
  return_address?: string;
  state?: string;
}

export interface ListLiquidationAddressesRequestData {
  limit?: number;
  starting_after?: string;
  ending_before?: string;
}

export interface ListLiquidationAddressesResponseData {
  count: number;
  data: LiquidationAddressRecord[];
}

export interface ListLiquidationAddressesData {
  (customerID: string, data?: ListLiquidationAddressesRequestData): Promise<ListLiquidationAddressesResponseData>;
}

export interface CreateLiquidationAddressRequestData {
  currency: 'usdb' | 'usdc' | 'usdt' | 'dai' | 'pyusd' | 'eurc' | 'any';
  chain: 'arbitrum' | 'avalanche_c_chain' | 'base' | 'ethereum' | 'optimism' | 'polygon' | 'solana' | 'stellar' | 'tron' | 'evm';
  external_account_id?: string;
  prefunded_account_id?: string;
  bridge_wallet_id?: string;
  destination_wire_message?: string;
  destination_sepa_reference?: string;
  destination_ach_reference?: string;
  destination_spei_reference?: string;
  destination_reference?: string;
  destination_payment_rail?:
    | 'ach'
    | 'wire'
    | 'ach_push'
    | 'ach_same_day'
    | 'arbitrum'
    | 'avalanche_c_chain'
    | 'base'
    | 'ethereum'
    | 'fiat_deposit_return'
    | 'optimism'
    | 'polygon'
    | 'sepa'
    | 'solana'
    | 'spei'
    | 'stellar'
    | 'swift'
    | 'tron';
  destination_currency?: 'dai' | 'eur' | 'eurc' | 'mxn' | 'pyusd' | 'usd' | 'usdb' | 'usdc' | 'usdt';
  destination_address?: string;
  destination_blockchain_memo?: string;
  return_address?: string;
  custom_developer_fee_percent?: string | null;
}

export interface CreateLiquidationAddressResponseData extends LiquidationAddressRecord {}

export interface CreateLiquidationAddressData {
  (
    customerID: string,
    data: CreateLiquidationAddressRequestData,
    idempotencyKey: string
  ): Promise<CreateLiquidationAddressResponseData>;
}

export interface ListAllLiquidationAddressesRequestData {
  limit?: number;
  starting_after?: string;
  ending_before?: string;
}

export interface ListAllLiquidationAddressesResponseData {
  count: number;
  data: LiquidationAddressRecord[];
}

export interface ListAllLiquidationAddressesData {
  (data?: ListAllLiquidationAddressesRequestData): Promise<ListAllLiquidationAddressesResponseData>;
}

export interface GetLiquidationAddressData {
  (customerID: string, liquidationAddressID: string): Promise<GetLiquidationAddressResponseData>;
}

export interface GetLiquidationAddressResponseData extends LiquidationAddressRecord {}

export interface UpdateLiquidationAddressRequestData {
  external_account_id?: string;
  custom_developer_fee_percent?: string | null;
  destination_ach_reference?: string;
  destination_wire_message?: string;
  destination_sepa_reference?: string;
  destination_spei_reference?: string;
  return_address?: string;
}

export interface UpdateLiquidationAddressResponseData extends LiquidationAddressRecord {}

export interface UpdateLiquidationAddressData {
  (
    customerID: string,
    liquidationAddressID: string,
    data: UpdateLiquidationAddressRequestData
  ): Promise<UpdateLiquidationAddressResponseData>;
}

export interface DrainRecord {
  id: string;
  amount: string;
  customer_id: string;
  liquidation_address_id: string;
  currency: 'dai' | 'eur' | 'eurc' | 'mxn' | 'pyusd' | 'usd' | 'usdb' | 'usdc' | 'usdt';
  state:
    | 'awaiting_funds'
    | 'in_review'
    | 'funds_received'
    | 'payment_submitted'
    | 'payment_processed'
    | 'canceled'
    | 'error'
    | 'undeliverable'
    | 'returned'
    | 'refunded';
  created_at: string;
  updated_at: string;
  deposit_tx_hash?: string;
  from_address?: string;
  source_payment_rail?: string;
  destination: {
    payment_rail:
      | 'ach'
      | 'wire'
      | 'ach_push'
      | 'ach_same_day'
      | 'arbitrum'
      | 'avalanche_c_chain'
      | 'base'
      | 'ethereum'
      | 'optimism'
      | 'pix'
      | 'polygon'
      | 'solana'
      | 'spei'
      | 'stellar';
    currency: 'usdb' | 'usdc' | 'usdt' | 'dai' | 'usd' | 'pyusd';
    to_address?: string;
    blockchain_memo?: string;
    external_account_id?: string;
    wire_message?: string;
    sepa_reference?: string;
    spei_reference?: string;
    reference?: string;
    ach_reference?: string;
    imad?: string;
    trace_number?: string;
    tracking_number?: string;
    transaction_id?: string;
    sending_institution_name?: string;
    uetr?: string;
  };
  destination_tx_hash?: string;
  refund_tx_hash?: string;
  return_details?: {
    reason?: string;
  };
  receipt: {
    initial_amount: string;
    developer_fee: string;
    subtotal_amount: string;
    converted_amount: string;
    exchange_rate: any;
    outgoing_amount: string;
    destination_currency: 'usdb' | 'usdc' | 'usdt' | 'dai' | 'usd' | 'pyusd';
    gas_fee?: string;
    url?: string;
  };
}

export interface ListDrainsRequestData {
  limit?: number;
  starting_after?: string;
  ending_before?: string;
  updated_after_ms?: number;
  updated_before_ms?: number;
}

export interface ListDrainsResponseData {
  count: number;
  data: DrainRecord[];
}

export interface ListDrainsData {
  (customerID: string, liquidationAddressID: string, data?: ListDrainsRequestData): Promise<ListDrainsResponseData>;
}

export interface ListAllDrainsRequestData {
  limit?: number;
  starting_after?: string;
  ending_before?: string;
  updated_after_ms?: number;
  updated_before_ms?: number;
}

export interface ListAllDrainsResponseData {
  count: number;
  data: DrainRecord[];
}

export interface ListAllDrainsData {
  (data?: ListAllDrainsRequestData): Promise<ListAllDrainsResponseData>;
}

export interface VirtualAccountRecord {
  id: string;
  status: 'activated' | 'deactivated';
  developer_fee_percent?: string;
  customer_id: string;
  created_at: string;
  source_deposit_instructions: {
    currency: string;
    payment_rails: string[];
    bank_name: string;
    bank_address: string;
    bank_beneficiary_name: string;
    bank_beneficiary_address: string;
    bank_account_number: string;
    bank_routing_number: string;
  };
  destination: {
    currency: 'usdb' | 'usdc' | 'usdt' | 'dai' | 'pyusd' | 'eurc';
    payment_rail: 'arbitrum' | 'avalanche_c_chain' | 'base' | 'ethereum' | 'optimism' | 'polygon' | 'solana' | 'stellar' | 'tron';
    address?: string;
    blockchain_memo?: string;
    bridge_wallet_id?: string;
    prefunded_account_id?: string;
  };
}

export interface ListVirtualAccountsRequestData {
  status?: 'activated' | 'deactivated';
  limit?: number;
  starting_after?: string;
  ending_before?: string;
}

export interface ListVirtualAccountsResponseData {
  count: number;
  data: VirtualAccountRecord[];
}

export interface ListVirtualAccountsData {
  (customerID: string, data?: ListVirtualAccountsRequestData): Promise<ListVirtualAccountsResponseData>;
}

export interface CreateVirtualAccountRequestData {
  developer_fee_percent?: string;
  source: {
    currency: 'usd' | 'eur' | 'mxn';
  };
  destination: {
    currency: 'usdb' | 'usdc' | 'usdt' | 'dai' | 'pyusd' | 'eurc';
    payment_rail: 'arbitrum' | 'avalanche_c_chain' | 'base' | 'ethereum' | 'optimism' | 'polygon' | 'solana' | 'stellar' | 'tron';
    address?: string;
    blockchain_memo?: string;
    bridge_wallet_id?: string;
    prefunded_account_id?: string;
  };
}

export interface CreateVirtualAccountResponseData extends VirtualAccountRecord {}

export interface CreateVirtualAccountData {
  (customerID: string, data: CreateVirtualAccountRequestData, idempotencyKey: string): Promise<CreateVirtualAccountResponseData>;
}

export interface GetVirtualAccountData {
  (customerID: string, virtualAccountID: string): Promise<GetVirtualAccountResponseData>;
}

export interface GetVirtualAccountResponseData extends VirtualAccountRecord {}

export interface UpdateVirtualAccountRequestData {
  destination?: {
    currency: 'usdb' | 'usdc' | 'usdt' | 'dai' | 'pyusd' | 'eurc';
    payment_rail: 'arbitrum' | 'avalanche_c_chain' | 'base' | 'ethereum' | 'optimism' | 'polygon' | 'solana' | 'stellar' | 'tron';
    address?: string;
    blockchain_memo?: string;
    bridge_wallet_id?: string;
    prefunded_account_id?: string;
  };
  developer_fee_percent?: string;
}

export interface UpdateVirtualAccountResponseData extends VirtualAccountRecord {}

export interface UpdateVirtualAccountData {
  (
    customerID: string,
    virtualAccountID: string,
    data: UpdateVirtualAccountRequestData
  ): Promise<UpdateVirtualAccountResponseData>;
}

export interface DeactivateVirtualAccountData {
  (customerID: string, virtualAccountID: string): Promise<DeactivateVirtualAccountResponseData>;
}

export interface DeactivateVirtualAccountResponseData extends VirtualAccountRecord {}

export interface ReactivateVirtualAccountData {
  (customerID: string, virtualAccountID: string): Promise<ReactivateVirtualAccountResponseData>;
}

export interface ReactivateVirtualAccountResponseData extends VirtualAccountRecord {}

export interface VirtualAccountEventRecord {
  id: string;
  type:
    | 'funds_scheduled'
    | 'funds_received'
    | 'payment_submitted'
    | 'payment_processed'
    | 'in_review'
    | 'refund'
    | 'microdeposit'
    | 'account_update'
    | 'deactivation'
    | 'activation';
  customer_id: string;
  virtual_account_id: string;
  amount: string;
  currency: 'usdb' | 'usdc' | 'usdt' | 'dai' | 'usd' | 'pyusd';
  developer_fee_amount: string;
  exchange_fee_amount: string;
  subtotal_amount: string;
  gas_fee: string;
  deposit_id?: string;
  destination_tx_hash?: string;
  destination_payment_rail?: string;
  source: {
    payment_rail: 'ach_push' | 'pix' | 'sepa' | 'spei' | 'wire';
    description?: string;
    sender_name?: string;
    sender_bank_routing_number?: string;
    trace_number?: string;
    bank_routing_number?: string;
    bank_name?: string;
    bank_beneficiary_name?: string;
    bank_beneficiary_address?: string;
    originator_name?: string;
    originator_address?: string;
    wire_message?: string;
    imad?: string;
    bic?: string;
    iban?: string;
    iban_last_4?: string;
    clabe?: string;
    reference?: string;
    tracking_number?: string;
    payment_scheme?: 'reversed_payment' | 'sepa_credit' | 'sepa_instant';
    uetr?: string;
  };
  created_at: string;
  receipt?: {
    initial_amount: string;
    developer_fee: string;
    exchange_fee: string;
    subtotal_amount: string;
    remaining_prefunded_balance?: string;
    gas_fee?: string;
    final_amount?: string;
    source_tx_hash?: any;
    destination_tx_hash?: any;
    exchange_rate?: any;
    url?: string;
  };
}

export interface ListVirtualAccountHistoryRequestData {
  deposit_id?: string;
  deposit_ids?: string[];
  tx_hash?: string;
  limit?: number;
  starting_after?: string;
  ending_before?: string;
  event_type?:
    | 'funds_received'
    | 'payment_submitted'
    | 'payment_processed'
    | 'in_review'
    | 'refund'
    | 'microdeposit'
    | 'account_update'
    | 'deactivation'
    | 'activation';
}

export interface ListVirtualAccountHistoryResponseData {
  count: number;
  data: { value: VirtualAccountEventRecord }[];
}

export interface ListVirtualAccountHistoryData {
  (
    customerID: string,
    virtualAccountID: string,
    data?: ListVirtualAccountHistoryRequestData
  ): Promise<ListVirtualAccountHistoryResponseData>;
}

export interface ListAllVirtualAccountHistoryRequestData {
  deposit_id?: string;
  deposit_ids?: string[];
  tx_hash?: string;
  limit?: number;
  starting_after?: string;
  ending_before?: string;
  event_type?:
    | 'funds_received'
    | 'payment_submitted'
    | 'payment_processed'
    | 'in_review'
    | 'refund'
    | 'microdeposit'
    | 'account_update'
    | 'deactivation'
    | 'activation';
  updated_after_ms?: number;
  updated_before_ms?: number;
}

export interface ListAllVirtualAccountHistoryResponseData {
  count: number;
  data: { value: VirtualAccountEventRecord }[];
}

export interface ListAllVirtualAccountHistoryData {
  (data?: ListAllVirtualAccountHistoryRequestData): Promise<ListAllVirtualAccountHistoryResponseData>;
}

//STATIC MEMOS

export interface StaticMemoRecord {
  id: string;
  developer_fee_percent?: string;
  source_deposit_instructions: {
    currency: 'usd';
    payment_rails: string[];
    deposit_message: string;
    bank_name: string;
    bank_address: string;
    bank_routing_number: string;
    bank_account_number: string;
    bank_beneficiary_name: string;
    bank_beneficiary_address: string;
  };
  destination: {
    currency: 'usdb' | 'usdc' | 'usdt' | 'dai' | 'pyusd' | 'eurc';
    payment_rail: 'arbitrum' | 'avalanche_c_chain' | 'base' | 'ethereum' | 'optimism' | 'polygon' | 'solana' | 'stellar' | 'tron';
    address: string;
    bridge_wallet_id?: string;
    blockchain_memo?: string;
  };
  created_at: string;
}

export interface ListStaticMemosRequestData {
  status?: 'activated' | 'deactivated';
  limit?: number;
  starting_after?: string;
  ending_before?: string;
}

export interface ListStaticMemosResponseData {
  count: number;
  data: StaticMemoRecord[];
}

export interface ListStaticMemosData {
  (data?: ListStaticMemosRequestData): Promise<ListStaticMemosResponseData>;
}

export interface ListStaticMemosForCustomerRequestData {
  status?: 'activated' | 'deactivated';
  limit?: number;
  starting_after?: string;
  ending_before?: string;
}

export interface ListStaticMemosForCustomerResponseData extends ListStaticMemosResponseData {}

export interface ListStaticMemosForCustomerData {
  (customerID: string, data?: ListStaticMemosForCustomerRequestData): Promise<ListStaticMemosForCustomerResponseData>;
}

export interface CreateStaticMemoRequestData {
  developer_fee_percent?: string;
  source: {
    currency: 'usd';
    payment_rail?: string;
  };
  destination: {
    currency: 'usdb' | 'usdc' | 'usdt' | 'dai' | 'pyusd' | 'eurc';
    payment_rail: 'arbitrum' | 'avalanche_c_chain' | 'base' | 'ethereum' | 'optimism' | 'polygon' | 'solana' | 'stellar' | 'tron';
    address: string;
    bridge_wallet_id?: string;
    blockchain_memo?: string;
  };
}

export interface CreateStaticMemoResponseData extends StaticMemoRecord {}

export interface CreateStaticMemoData {
  (customerID: string, data: CreateStaticMemoRequestData): Promise<CreateStaticMemoResponseData>;
}

export interface GetStaticMemoData {
  (customerID: string, staticMemoID: string): Promise<GetStaticMemoResponseData>;
}

export interface GetStaticMemoResponseData extends StaticMemoRecord {}

export interface UpdateStaticMemoRequestData {
  destination?: {
    currency: 'usdb' | 'usdc' | 'usdt' | 'dai' | 'pyusd' | 'eurc';
    payment_rail: 'arbitrum' | 'avalanche_c_chain' | 'base' | 'ethereum' | 'optimism' | 'polygon' | 'solana' | 'stellar' | 'tron';
    address: string;
  };
  developer_fee_percent?: string;
}

export interface UpdateStaticMemoResponseData extends StaticMemoRecord {}

export interface UpdateStaticMemoData {
  (customerID: string, staticMemoID: string, data: UpdateStaticMemoRequestData): Promise<UpdateStaticMemoResponseData>;
}

export interface StaticMemoEventRecord {
  id: string;
  type: 'funds_received' | 'payment_submitted' | 'payment_processed' | 'in_review' | 'refunded' | 'account_update';
  customer_id: string;
  static_memo_id: string;
  amount: string;
  currency: 'usdb' | 'usdc' | 'usdt' | 'dai' | 'usd' | 'pyusd';
  developer_fee_amount: string;
  exchange_fee_amount: string;
  subtotal_amount: string;
  gas_fee: string;
  deposit_id?: string;
  destination_tx_hash?: string;
  destination_payment_rail?: string;
  source_deposit_instructions: {
    deposit_message: string;
  };
  source: {
    payment_rail:
      | 'ach'
      | 'wire'
      | 'ach_push'
      | 'ach_same_day'
      | 'arbitrum'
      | 'avalanche_c_chain'
      | 'base'
      | 'ethereum'
      | 'optimism'
      | 'pix'
      | 'polygon'
      | 'solana'
      | 'spei'
      | 'stellar';
    description?: string;
    sender_name?: string;
    sender_bank_routing_number?: string;
    trace_number?: string;
    bank_routing_number?: string;
    bank_name?: string;
    bank_beneficiary_name?: string;
    bank_beneficiary_address?: string;
    originator_name?: string;
    originator_address?: string;
    wire_message?: string;
    imad?: string;
    omad?: string;
  };
  created_at: string;
}

export interface ListStaticMemoHistoryRequestData {
  deposit_id?: string;
  deposit_ids?: string[];
  tx_hash?: string;
  limit?: number;
  starting_after?: string;
  ending_before?: string;
  event_type?:
    | 'funds_received'
    | 'payment_submitted'
    | 'payment_processed'
    | 'in_review'
    | 'refund'
    | 'microdeposit'
    | 'account_update'
    | 'deactivation'
    | 'activation';
}

export interface ListStaticMemoHistoryResponseData {
  count: number;
  data: { value: StaticMemoEventRecord }[];
}

export interface ListStaticMemoHistoryData {
  (customerID: string, staticMemoID: string, data?: ListStaticMemoHistoryRequestData): Promise<ListStaticMemoHistoryResponseData>;
}

export interface ListAllStaticMemoHistoryRequestData {
  deposit_id?: string;
  deposit_ids?: string[];
  tx_hash?: string;
  limit?: number;
  starting_after?: string;
  ending_before?: string;
  event_type?:
    | 'funds_received'
    | 'payment_submitted'
    | 'payment_processed'
    | 'in_review'
    | 'refund'
    | 'microdeposit'
    | 'account_update'
    | 'deactivation'
    | 'activation';
  updated_after_ms?: number;
  updated_before_ms?: number;
}

export interface ListAllStaticMemoHistoryResponseData {
  count: number;
  data: { value: StaticMemoEventRecord }[];
}

export interface ListAllStaticMemoHistoryData {
  (data?: ListAllStaticMemoHistoryRequestData): Promise<ListAllStaticMemoHistoryResponseData>;
}

//CARDS

export interface CreateCardPinUpdateUrlResponseData {
  url: string;
}

export interface CreateCardPinUpdateUrlData {
  (customerID: string, cardAccountID: string): Promise<CreateCardPinUpdateUrlResponseData>;
}

export interface CreateCardEphemeralKeyRequestData {
  client_nonce: string;
}

export interface CreateCardEphemeralKeyResponseData {
  ephemeral_key: string;
}

export interface CreateCardEphemeralKeyData {
  (
    customerID: string,
    cardAccountID: string,
    data: CreateCardEphemeralKeyRequestData,
    idempotencyKey: string
  ): Promise<CreateCardEphemeralKeyResponseData>;
}

export interface GetCardProgramSummaryRequestData {
  period: 'year' | 'month' | 'week' | 'day' | 'lifetime';
  period_key?: string;
}

export interface GetCardProgramSummaryResponseData {
  period: 'year' | 'month' | 'week' | 'day' | 'lifetime';
  period_starting: string;
  cards_provisioned_count: number;
  card_transactions_count: number;
  provisioned_cards_by_country: { [key: string]: number };
  transaction_volume: string;
  transacting_card_accounts_count: number;
  card_transactions_count_by_country: { [key: string]: number };
  transaction_volume_by_country: { [key: string]: string };
  transacting_cards_by_country: { [key: string]: number };
}

export interface GetCardProgramSummaryData {
  (data: GetCardProgramSummaryRequestData): Promise<GetCardProgramSummaryResponseData>;
}

export interface GetCardDesignsResponseData {
  card_designs: {
    shortname: string;
    type: 'virtual' | 'physical';
  }[];
  default_card_design_shortname: string;
}

export interface GetCardDesignsData {
  (): Promise<GetCardDesignsResponseData>;
}

export interface CardAccountRecord {
  id: string;
  client_reference_id?: string;
  customer_id: string;
  cardholder_name: {
    first_name: string;
    middle_name?: string;
    last_name: string;
  };
  card_image_url?: string;
  status: 'active' | 'pending' | 'inactive' | 'frozen';
  status_reason?: string;
  card_details: {
    last_4: string;
    expiry: string;
    bin: string;
    pin_status: 'not_set' | 'ok';
  };
  balances: {
    available: {
      amount: string;
      currency: 'usdc';
    };
    hold: {
      amount: string;
      currency: 'usdc';
    };
  };
  freezes: {
    card_account_id: string;
    reason: 'lost_or_stolen' | 'suspicious_activity' | 'planned_inactivity' | 'suspected_fraud' | 'other';
    reason_detail?: string;
    starting_at?: string;
    ending_at?: string;
    created_at: string;
  }[];
  crypto_account?: {
    type: 'standard' | 'bridge_wallet';
    address: string;
  };
  funding_instructions?: {
    currency: 'usdc';
    chain: 'arbitrum' | 'avalanche_c_chain' | 'base' | 'ethereum' | 'optimism' | 'polygon' | 'solana' | 'stellar';
    address: string;
    memo?: string;
  };
  additional_funding_instructions?: {
    currency: 'usdc';
    chain: 'arbitrum' | 'avalanche_c_chain' | 'base' | 'ethereum' | 'optimism' | 'polygon' | 'solana' | 'stellar';
    address: string;
    memo?: string;
  }[];
}

export interface GetCardAccountData {
  (customerID: string, cardAccountID: string): Promise<GetCardAccountResponseData>;
}

export interface GetCardAccountResponseData extends CardAccountRecord {}

export interface ListCardAccountsResponseData {
  count: number;
  data: CardAccountRecord[];
}

export interface ListCardAccountsData {
  (customerID: string): Promise<ListCardAccountsResponseData>;
}

export interface CreateCardAccountRequestData {
  client_reference_id?: string;
  currency: 'usdc';
  chain: 'arbitrum' | 'avalanche_c_chain' | 'base' | 'ethereum' | 'optimism' | 'polygon' | 'solana' | 'stellar';
  crypto_account?: {
    type: 'standard' | 'bridge_wallet';
    address: string;
  };
  card_design_shortname?: string;
}

export interface CreateCardAccountResponseData extends CardAccountRecord {}

export interface CreateCardAccountData {
  (customerID: string, data: CreateCardAccountRequestData, idempotencyKey: string): Promise<CreateCardAccountResponseData>;
}

export interface CreateCardFreezeRequestData {
  initiator: 'developer' | 'customer';
  reason: 'lost_or_stolen' | 'suspicious_activity' | 'planned_inactivity' | 'suspected_fraud' | 'other';
  reason_detail?: string;
  starting_at?: string;
  ending_at?: string;
}

export interface CreateCardFreezeResponseData {
  status: 'freeze_created' | 'freeze_replaced';
  card_account_id: string;
  initiator: 'developer' | 'customer';
  reason: 'lost_or_stolen' | 'suspicious_activity' | 'planned_inactivity' | 'suspected_fraud' | 'other';
  reason_detail?: string;
  starting_at: string;
  ending_at?: string;
  created_at: string;
}

export interface CreateCardFreezeData {
  (
    customerID: string,
    cardAccountID: string,
    data: CreateCardFreezeRequestData,
    idempotencyKey: string
  ): Promise<CreateCardFreezeResponseData>;
}

export interface CreateCardUnfreezeRequestData {
  initiator: 'developer' | 'customer';
}

export interface CreateCardUnfreezeResponseData {
  card_account_id: string;
  initiator: 'developer' | 'customer';
  reason: 'lost_or_stolen' | 'suspicious_activity' | 'planned_inactivity' | 'suspected_fraud' | 'other';
  reason_detail?: string;
  starting_at: string;
  ending_at?: string;
  created_at: string;
  status: 'freeze_removed';
}

export interface CreateCardUnfreezeData {
  (customerID: string, cardAccountID: string, data: CreateCardUnfreezeRequestData): Promise<CreateCardUnfreezeResponseData>;
}

export interface CreateMobileWalletProvisioningRequestRequestData {
  wallet_provider: 'apple_pay' | 'google_pay';
  apple_pay?: {
    encoding?: 'base64' | 'hex';
    leaf_cert: string;
    subordinate_cert: string;
    nonce: string;
    nonce_signature: string;
  };
  google_pay?: {
    client_wallet_account_id: string;
    client_device_id: string;
  };
}

export interface CreateMobileWalletProvisioningRequestResponseData {
  wallet_provider: 'apple_pay' | 'google_pay';
  apple_pay?: {
    activation_data: string;
    encrypted_pass_data: string;
    ephemeral_public_key: string;
  };
  google_pay?: {
    opaque_payment_card: string;
  };
}

export interface CreateMobileWalletProvisioningRequestData {
  (
    customerID: string,
    cardAccountID: string,
    data: CreateMobileWalletProvisioningRequestRequestData
  ): Promise<CreateMobileWalletProvisioningRequestResponseData>;
}

export interface GetCardAuthorizationsRequestData {
  limit?: number;
  starting_time?: string;
  ending_time?: string;
  status?: 'approved' | 'denied';
}

export interface CardAuthorizationRecord {
  id: string;
  amount: string;
  billing_amount?: string;
  currency: 'usd';
  merchant_category_code: string;
  description: string;
  authorized_at: string;
  details: {
    vendor_auth_id?: string;
  };
  local_transaction_details?: {
    amount: string;
    currency: string;
    exchange_rate: string;
  };
  verification_data?: {
    address_check?: 'match' | 'not_provided' | 'mismatch';
    address_postal_code_check?: 'match' | 'not_provided' | 'mismatch';
    cvv_check?: 'match' | 'not_provided' | 'mismatch';
    pin_check?: 'verified' | 'failed' | 'locked' | 'not_set' | 'blocked' | 'no_pin_passed' | 'unknown';
    three_d_secure_check?: 'attempt_acknowledged' | 'authenticated' | 'failed' | 'required';
  };
}

export interface GetCardAuthorizationsResponseData {
  count: number;
  data: CardAuthorizationRecord[];
}

export interface GetCardAuthorizationsData {
  (
    customerID: string,
    cardAccountID: string,
    data?: GetCardAuthorizationsRequestData
  ): Promise<GetCardAuthorizationsResponseData>;
}

export interface GetCardAuthorizationsData {
  (
    customerID: string,
    cardAccountID: string,
    data?: GetCardAuthorizationsRequestData
  ): Promise<GetCardAuthorizationsResponseData>;
}

export interface GetCardTransactionsRequestData {
  limit?: number;
  starting_time?: string;
  ending_time?: string;
  page_size?: number;
  page?: number;
  status?: ('pending' | 'posted')[];
  pagination_token?: string;
  category_family?: 'cards' | 'crypto';
}

export interface CardTransactionRecord {
  id: string;
  card_account_id: string;
  customer_id: string;
  category: 'adjustment' | 'fee' | 'purchase' | 'refund' | 'crypto_funding' | 'crypto_return' | 'crypto_withdrawal';
  amount: string;
  billing_amount?: string;
  currency: 'usd' | 'usdc';
  merchant_category_code?: string;
  merchant_name?: string;
  merchant_location?: string;
  description: string;
  local_transaction_details?: {
    amount: string;
    currency: string;
    exchange_rate: string;
  };
  posted_at: string;
  authorized_at?: string;
}

export interface GetCardTransactionsResponseData {
  page?: number;
  pagination_token?: string;
  count: number;
  total_pages: number;
  total_count: number;
  data: CardTransactionRecord[];
}

export interface GetCardTransactionsData {
  (customerID: string, cardAccountID: string, data?: GetCardTransactionsRequestData): Promise<GetCardTransactionsResponseData>;
}

export interface GetCardTransactionsData {
  (customerID: string, cardAccountID: string, data?: GetCardTransactionsRequestData): Promise<GetCardTransactionsResponseData>;
}

export interface GetCardTransactionData {
  (customerID: string, cardAccountID: string, transactionID: string): Promise<GetCardTransactionResponseData>;
}

export interface GetCardTransactionResponseData extends CardTransactionRecord {}

export interface GetCardTransactionResponseData extends CardTransactionRecord {}

export interface CardSpendingLimit {
  period: 'daily' | 'trial_lifetime';
  timezone?: string;
  next_reset_at?: string;
  total_amount: string;
  remaining_amount: string;
  currency: 'usd';
}

export interface GetCardAuthControlsResponseData {
  customer_id: string;
  card_account_id: string;
  spending_limits: CardSpendingLimit[];
}

export interface GetCardAuthControlsData {
  (customerID: string, cardAccountID: string): Promise<GetCardAuthControlsResponseData>;
}

export interface GetCardAuthControlsData {
  (customerID: string, cardAccountID: string): Promise<GetCardAuthControlsResponseData>;
}

export interface CreateCardDepositAddressRequestData {
  chain: 'arbitrum' | 'avalanche_c_chain' | 'base' | 'ethereum' | 'optimism' | 'polygon' | 'solana' | 'stellar';
}

export interface CreateCardDepositAddressResponseData {
  currency: 'usdc';
  chain: 'arbitrum' | 'avalanche_c_chain' | 'base' | 'ethereum' | 'optimism' | 'polygon' | 'solana' | 'stellar';
  address: string;
  memo?: string;
}

export interface CreateCardDepositAddressData {
  (
    customerID: string,
    cardAccountID: string,
    data: CreateCardDepositAddressRequestData
  ): Promise<CreateCardDepositAddressResponseData>;
}

export interface CreateCardDepositAddressData {
  (
    customerID: string,
    cardAccountID: string,
    data: CreateCardDepositAddressRequestData,
    idempotencyKey: string
  ): Promise<CreateCardDepositAddressResponseData>;
}

export interface GetCardWithdrawalsRequestData {
  limit?: number;
  starting_after?: string;
  ending_before?: string;
}

export interface CardWithdrawalRecord {
  id: string;
  amount: string;
  type: 'top_up_balance_withdrawal' | 'fee';
  currency: 'usdc';
  destination: {
    chain: string;
    address: string;
    memo?: string;
    tx_hash?: string;
    gas_fee?: {
      amount: string;
      currency: string;
    };
  };
  client_note?: string;
  created_at: string;
  updated_at: string;
}

export interface GetCardWithdrawalsResponseData {
  count: number;
  data: CardWithdrawalRecord[];
}

export interface GetCardWithdrawalsData {
  (customerID: string, cardAccountID: string, data?: GetCardWithdrawalsRequestData): Promise<GetCardWithdrawalsResponseData>;
}

export interface GetCardWithdrawalsData {
  (customerID: string, cardAccountID: string, data?: GetCardWithdrawalsRequestData): Promise<GetCardWithdrawalsResponseData>;
}

export interface CreateCardWithdrawalRequestData {
  amount: string;
  type?: 'top_up_balance_withdrawal' | 'fee';
  destination: {
    chain: string;
    address: string;
    memo?: string;
  };
  client_note?: string;
}

export interface CreateCardWithdrawalResponseData extends CardWithdrawalRecord {}

export interface CreateCardWithdrawalData {
  (
    customerID: string,
    cardAccountID: string,
    data: CreateCardWithdrawalRequestData,
    idempotencyKey: string
  ): Promise<CreateCardWithdrawalResponseData>;
}

export interface CreateCardWithdrawalData {
  (
    customerID: string,
    cardAccountID: string,
    data: CreateCardWithdrawalRequestData,
    idempotencyKey: string
  ): Promise<CreateCardWithdrawalResponseData>;
}

export interface GetCardWithdrawalData {
  (customerID: string, cardAccountID: string, cardWithdrawalID: string): Promise<GetCardWithdrawalResponseData>;
}

export interface GetCardWithdrawalResponseData extends CardWithdrawalRecord {}

export interface GetCardWithdrawalResponseData extends CardWithdrawalRecord {}

export interface GenerateCardAccountStatementData {
  (customerID: string, cardAccountID: string, period: string): Promise<Buffer>;
}

export interface GenerateCardAccountStatementData {
  (customerID: string, cardAccountID: string, period: string): Promise<Buffer>;
}

export interface TransferDestination {
  currency: 'dai' | 'eur' | 'eurc' | 'mxn' | 'pyusd' | 'usd' | 'usdb' | 'usdc' | 'usdt';
  payment_rail:
    | 'ach'
    | 'wire'
    | 'ach_push'
    | 'ach_same_day'
    | 'arbitrum'
    | 'avalanche_c_chain'
    | 'base'
    | 'ethereum'
    | 'fiat_deposit_return'
    | 'optimism'
    | 'polygon'
    | 'sepa'
    | 'solana'
    | 'spei'
    | 'stellar'
    | 'swift'
    | 'tron';
  external_account_id?: string;
  bridge_wallet_id?: string;
  omad?: string;
  imad?: string;
  trace_number?: string;
  wire_message?: string;
  sepa_reference?: string;
  swift_reference?: string;
  spei_reference?: string;
  reference?: string;
  swift_charges?: 'our' | 'sha';
  ach_reference?: string;
  uetr?: string;
  blockchain_memo?: string;
  deposit_id?: string;
  tracking_number?: string;
  transaction_id?: string;
  sending_institution_name?: string;
}

export interface CreateBatchSettlementScheduleRequestData {
  destination: TransferDestination;
}

export interface CreateBatchSettlementScheduleResponseData {
  id: string;
}

export interface CreateBatchSettlementScheduleData {
  (
    customerID: string,
    data: CreateBatchSettlementScheduleRequestData,
    idempotencyKey: string
  ): Promise<CreateBatchSettlementScheduleResponseData>;
}

export interface CreateBatchSettlementScheduleData {
  (
    customerID: string,
    data: CreateBatchSettlementScheduleRequestData,
    idempotencyKey: string
  ): Promise<CreateBatchSettlementScheduleResponseData>;
}

//DEVELOERS

export interface UpdateDeveloperFeesRequestData {
  default_liquidation_address_fee_percent: string;
}

export interface UpdateDeveloperFeesResponseData {
  summary: string;
}

export interface UpdateDeveloperFeesData {
  (data: UpdateDeveloperFeesRequestData): Promise<UpdateDeveloperFeesResponseData>;
}

export interface UpdateDeveloperFeesData {
  (data: UpdateDeveloperFeesRequestData, idempotencyKey: string): Promise<UpdateDeveloperFeesResponseData>;
}

export interface GetDeveloperFeesResponseData {
  default_liquidation_address_fee_percent: string;
}

export interface GetDeveloperFeesData {
  (): Promise<GetDeveloperFeesResponseData>;
}

export interface GetDeveloperFeesData {
  (): Promise<GetDeveloperFeesResponseData>;
}

export interface GetFeeExternalAccountResponseData {
  id: string;
  currency: 'usd' | 'eur' | 'mxn';
  bank_name: string;
  account_owner_name: string;
  last_4?: string;
  account_type: 'us' | 'iban' | 'clabe' | 'pix' | 'unknown';
  account_owner_type?: 'individual' | 'business';
  first_name?: string;
  last_name?: string;
  business_name?: string;
  address?: {
    street_line_1: string;
    street_line_2?: string;
    city: string;
    state?: string;
    postal_code?: string;
    country: string;
  };
  created_at: string;
  updated_at: string;
  active: boolean;
  beneficiary_address_valid: boolean;
  account: {
    last_4: string;
    routing_number: string;
    checking_or_savings: 'checking' | 'savings';
  };
}

export interface GetFeeExternalAccountData {
  (): Promise<GetFeeExternalAccountResponseData>;
}

export interface GetFeeExternalAccountData {
  (): Promise<GetFeeExternalAccountResponseData>;
}

export interface CreateFeeExternalAccountRequestData {
  currency?: 'usd' | 'eur' | 'mxn';
  bank_name?: string;
  account_owner_name: string;
  account_number?: string;
  routing_number?: string;
  account_type?: 'us' | 'iban' | 'clabe' | 'pix';
  account_owner_type?: 'individual' | 'business';
  first_name?: string;
  last_name?: string;
  business_name?: string;
  address?: {
    street_line_1: string;
    street_line_2?: string;
    city: string;
    state?: string;
    postal_code?: string;
    country: string;
  };
  account?: {
    account_number: string;
    routing_number: string;
    checking_or_savings?: 'checking' | 'savings';
  };
}

export interface CreateFeeExternalAccountResponseData extends GetFeeExternalAccountResponseData {}

export interface CreateFeeExternalAccountData {
  (data: CreateFeeExternalAccountRequestData, idempotencyKey: string): Promise<CreateFeeExternalAccountResponseData>;
}

export interface RejectionReason {
  developer_reason: string;
  reason: string;
  created_at: string;
}

export interface IndividualKycLinkRecord {
  id: string;
  type: 'individual' | 'business';
  customer_id: string;
  full_name: string;
  email: string;
  kyc_link: string;
  kyc_status:
    | 'not_started'
    | 'incomplete'
    | 'awaiting_questionnaire'
    | 'awaiting_ubo'
    | 'under_review'
    | 'approved'
    | 'rejected'
    | 'paused'
    | 'offboarded';
  rejection_reasons: RejectionReason[];
  tos_link: string;
  tos_status: 'pending' | 'approved';
  created_at: string;
}

export interface ListAllKycLinksRequestData {
  customer_id?: string;
  email?: string;
  starting_after?: string;
  ending_before?: string;
  limit?: number;
}

export interface ListAllKycLinksResponseData {
  count: number;
  data: IndividualKycLinkRecord[];
}

export interface ListAllKycLinksData {
  (data?: ListAllKycLinksRequestData): Promise<ListAllKycLinksResponseData>;
}

export interface ListAllKycLinksData {
  (data?: ListAllKycLinksRequestData): Promise<ListAllKycLinksResponseData>;
}

export interface CreateKycLinksRequestData {
  full_name?: string;
  email: string;
  type: 'individual' | 'business';
  endorsements?: ('base' | 'sepa' | 'spei' | 'cards')[];
  redirect_uri?: string;
}

export interface CreateKycLinksResponseData extends IndividualKycLinkRecord {}

export interface CreateKycLinksData {
  (data: CreateKycLinksRequestData, idempotencyKey: string): Promise<CreateKycLinksResponseData>;
}

export interface CreateKycLinksData {
  (data: CreateKycLinksRequestData, idempotencyKey: string): Promise<CreateKycLinksResponseData>;
}

export interface GetKycLinkStatusData {
  (kycLinkID: string): Promise<GetKycLinkStatusResponseData>;
}

export interface GetKycLinkStatusResponseData extends IndividualKycLinkRecord {}

export interface GetKycLinkStatusResponseData extends IndividualKycLinkRecord {}

export interface FundsRequestRecord {
  id: string;
  deposit_id: string;
  customer_id: string;
  amount: string;
  currency: 'usdb' | 'usdc' | 'usdt' | 'dai' | 'usd' | 'pyusd';
  payment_rail: string;
  fraud: boolean;
  notice_date: string;
  imad?: string;
  trace_number?: string;
  bank_transaction_id?: string;
  created_at: string;
  deposit_created_at: string;
}

export interface ListFundsRequestsRequestData {
  limit?: number;
  starting_after?: string;
  ending_before?: string;
  customer_id?: string;
  fraud?: boolean;
  notice_date_starting_on?: string;
  notice_date_ending_on?: string;
}

export interface ListFundsRequestsResponseData {
  count: number;
  data: FundsRequestRecord[];
}

export interface ListFundsRequestsData {
  (data?: ListFundsRequestsRequestData): Promise<ListFundsRequestsResponseData>;
}

//WEBHOOKS

export interface WebhookRecord {
  id: string;
  url: string;
  status: 'active' | 'disabled' | 'deleted';
  public_key: string;
  event_categories?: (
    | 'customer'
    | 'kyc_link'
    | 'liquidation_address.drain'
    | 'static_memo.activity'
    | 'transfer'
    | 'virtual_account.activity'
    | 'card_account'
    | 'card_transaction'
    | 'card_withdrawal'
    | 'posted_card_account_transaction'
  )[];
}

export interface ListWebhooksResponseData {
  data: WebhookRecord[];
}

export interface ListWebhooksData {
  (): Promise<ListWebhooksResponseData>;
}

export interface CreateWebhookRequestData {
  url: string;
  event_epoch: 'webhook_creation' | 'beginning_of_time';
  event_categories?: (
    | 'customer'
    | 'kyc_link'
    | 'liquidation_address.drain'
    | 'static_memo.activity'
    | 'transfer'
    | 'virtual_account.activity'
    | 'card_account'
    | 'card_transaction'
    | 'card_withdrawal'
    | 'posted_card_account_transaction'
  )[];
}

export interface CreateWebhookResponseData extends WebhookRecord {}

export interface CreateWebhookData {
  (data: CreateWebhookRequestData): Promise<CreateWebhookResponseData>;
}

export interface UpdateWebhookRequestData {
  url: string;
  status: 'active' | 'disabled';
  event_categories?: (
    | 'customer'
    | 'kyc_link'
    | 'liquidation_address.drain'
    | 'static_memo.activity'
    | 'transfer'
    | 'virtual_account.activity'
    | 'card_account'
    | 'card_transaction'
    | 'card_withdrawal'
    | 'posted_card_account_transaction'
  )[];
}

export interface UpdateWebhookResponseData extends WebhookRecord {}

export interface UpdateWebhookData {
  (webhookID: string, data: UpdateWebhookRequestData): Promise<UpdateWebhookResponseData>;
}

export interface UpdateWebhookData {
  (webhookID: string, data: UpdateWebhookRequestData): Promise<UpdateWebhookResponseData>;
}

export interface DeleteWebhookData {
  (webhookID: string): Promise<WebhookRecord>;
}

export interface WebhookEventRecord {
  api_version: string;
  event_id: string;
  event_developer_id: string;
  event_sequence: number;
  event_category: string;
  event_type: string;
  event_object_id: string;
  event_object_status: string | null;
  event_object: any; // The actual object, e.g., transfer object
  event_object_changes: Record<string, any>; // Changes in fields
  event_created_at: string;
}

export interface ListWebhookEventsRequestData {
  limit?: number;
  starting_after?: string;
  ending_before?: string;
}

export interface ListWebhookEventsResponseData {
  data: WebhookEventRecord[];
}

export interface ListWebhookEventsData {
  (webhookID: string, data?: ListWebhookEventsRequestData): Promise<ListWebhookEventsResponseData>;
}

export interface WebhookEventDeliveryLog {
  status: number;
  event_id: string;
  response_body: string;
  created_at: string;
}

export interface ListWebhookLogsResponseData {
  count: number;
  data: WebhookEventDeliveryLog[];
}

export interface ListWebhookLogsData {
  (webhookID: string): Promise<ListWebhookLogsResponseData>;
}

export interface GetAssociatedPersonByAssociatedPersonIdData {
  (associatedPersonID: string): Promise<GetAssociatedPersonResponseData>;
}

export interface GetAssociatedPersonByAssociatedPersonIdResponseData extends AssociatedPersonRecord {}

export interface UpdateAssociatedPersonByIdRequestData {
  first_name: string;
  middle_name?: string;
  last_name: string;
  transliterated_first_name?: string;
  transliterated_middle_name?: string;
  transliterated_last_name?: string;
  email: string;
  phone?: string;
  residential_address: {
    street_line_1: string;
    street_line_2?: string;
    city: string;
    subdivision?: string;
    postal_code?: string;
    country: string;
  };
  transliterated_residential_address?: {
    street_line_1: string;
    street_line_2?: string;
    city: string;
    subdivision?: string;
    postal_code?: string;
    country: string;
  };
  birth_date: string;
  has_ownership: boolean;
  has_control: boolean;
  is_signer: boolean;
  is_director?: boolean;
  title?: string;
  ownership_percentage?: number;
  attested_ownership_structure_at?: string;
  relationship_established_at?: string;
  verified_govid_at?: string;
  verified_selfie_at?: string;
  completed_customer_safety_check_at?: string;
  identifying_information: {
    type: string;
    issuing_country: string;
    number?: string;
    description?: string;
    expiration?: string;
    image_front?: string;
    image_back?: string;
  }[];
  documents?: {
    purposes: string[];
    file: string;
    description?: string;
  }[];
}

export interface UpdateAssociatedPersonByIdResponseData {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  has_ownership: boolean;
  has_control: boolean;
  is_signer: boolean;
  title?: string;
  attested_ownership_structure_at?: string;
  relationship_established_at: string;
  created_at: number;
  updated_at: number;
}

export interface UpdateAssociatedPersonByIdData {
  (associatedPersonID: string, data: UpdateAssociatedPersonByIdRequestData): Promise<UpdateAssociatedPersonByIdResponseData>;
}
export interface DeleteAssociatedPersonByIdData {
  (associatedPersonID: string): Promise<AssociatedPersonRecord>;
}

//EXCHANGE RATES

export interface GetExchangeRateRequestData {
  from: 'brl' | 'btc' | 'eth' | 'eur' | 'mxn' | 'sol' | 'usd' | 'usdt';
  to: 'brl' | 'btc' | 'eth' | 'eur' | 'mxn' | 'sol' | 'usd' | 'usdt';
}

export interface GetExchangeRateResponseData {
  midmarket_rate: string;
  buy_rate: string;
  sell_rate: string;
}

export interface GetExchangeRateData {
  (data: GetExchangeRateRequestData): Promise<GetExchangeRateResponseData>;
}

//LISTS

export interface OccupationCodeRecord {
  display_name: string;
  code: string;
}

export interface GetOccupationCodesData {
  (): Promise<OccupationCodeRecord[]>;
}

export interface SubdivisionRecord {
  name: string;
  code: string;
}

export interface CountryRecord {
  name: string;
  alpha3: string;
  postal_code_format: string | null;
  subdivisions: SubdivisionRecord[];
}

export interface GetCountriesResponseData {
  count: number;
  data: CountryRecord[];
}

export interface GetCountriesData {
  (): Promise<GetCountriesResponseData>;
}

//CRYPTO RETURN POLICIES

export interface CryptoReturnPolicyRecord {
  id: string;
  developer_id: string;
  refund_destination_address: string;
  refund_destination_blockchain_memo: string;
  refund_destination_chain: string;
  refund_destination_currency: string;
  strategy: string;
}

export interface GetCryptoReturnPoliciesData {
  (): Promise<CryptoReturnPolicyRecord[]>;
}

export interface CreateCryptoReturnPolicyRequestData {
  refund_destination_address?: string;
  refund_destination_blockchain_memo?: string;
  refund_destination_chain?: string;
  refund_destination_currency?: string;
  strategy: string;
}

export interface CreateCryptoReturnPolicyResponseData extends CryptoReturnPolicyRecord {}

export interface CreateCryptoReturnPolicyData {
  (data: CreateCryptoReturnPolicyRequestData, idempotencyKey: string): Promise<CreateCryptoReturnPolicyResponseData>;
}

export interface UpdateCryptoReturnPolicyRequestData {
  refund_destination_address?: string;
  refund_destination_blockchain_memo?: string;
  refund_destination_chain?: string;
  refund_destination_currency?: string;
  strategy: string;
}

export interface UpdateCryptoReturnPolicyResponseData extends CryptoReturnPolicyRecord {}

export interface UpdateCryptoReturnPolicyData {
  (policyID: string, data: UpdateCryptoReturnPolicyRequestData): Promise<UpdateCryptoReturnPolicyResponseData>;
}

export interface DeleteCryptoReturnPolicyData {
  (policyID: string): Promise<CryptoReturnPolicyRecord>;
}

export interface GetRewardRatesRequestData {
  since?: string;
}

export interface GetRewardRatesResponseData {
  rate: string;
  effective_at: string;
  expires_at: string | null;
}

export interface GetRewardRatesData {
  (data?: GetRewardRatesRequestData): Promise<GetRewardRatesResponseData>;
}

export interface GetRewardSummaryResponseData {
  developer_id: string;
  currency: string;
  balance: string;
  rewards: string;
  updated_at: string;
}

export interface GetRewardSummaryData {
  (currency: string): Promise<GetRewardSummaryResponseData>;
}

export interface GetCurrencyRewardRatesRequestData {
  since?: string;
}

export interface GetCurrencyRewardRatesResponseData {
  rate: string;
  effective_at: string;
  expires_at: string | null;
}

export interface GetCurrencyRewardRatesData {
  (currency: string, data?: GetCurrencyRewardRatesRequestData): Promise<GetCurrencyRewardRatesResponseData>;
}

export interface GetCustomerRewardSummaryResponseData {
  developer_id: string;
  customer_id: string;
  currency: string;
  balance: string;
  rewards: string;
  updated_at: string;
}

export interface GetCustomerRewardSummaryData {
  (currency: string, customerID: string): Promise<GetCustomerRewardSummaryResponseData>;
}

export interface CustomerRewardHistoryRecord {
  balance: string;
  amount: string;
  currency: string;
  date: string;
}

export interface GetCustomerRewardHistoryResponseData {
  customer_id: string;
  rewards: CustomerRewardHistoryRecord[];
}

export interface GetCustomerRewardHistoryData {
  (currency: string, customerID: string): Promise<GetCustomerRewardHistoryResponseData>;
}
