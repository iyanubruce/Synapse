export interface BrailCredentials {
  baseUrl: string;
  secretKey: string;
}

// Customers
export interface CreateCustomerRequestData {
  lastName: string;
  firstName: string;
  email: string;
  phone: string;
  countryCode: string;
}

export interface CreateCustomerData {
  (data: CreateCustomerRequestData): Promise<CreateCustomerResponseData>;
}

export interface CreateCustomerResponseData {
  status: boolean;
  message: string;
  data: {
    id: string;
    createdAt: string;
    updatedAt: string;
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    countryCode: string;
    blacklist: boolean;
  };
}

export interface GetCustomerData {
  (customerId: string): Promise<GetCustomerResponseData>;
}

export interface GetCustomerResponseData {
  status: boolean;
  message: string;
  data: {
    id: string;
    createdAt: string;
    updatedAt: string;
    firstName: string | null;
    lastName: string | null;
    email: string;
    phone: string | null;
    countryCode: string | null;
    customerId: string;
    blacklist: boolean;
    meta: {
      page: number;
      take: number;
      itemCount: number;
      pageCount: number;
      hasPreviousPage: boolean;
      hasNextPage: boolean;
    };
  };
}

export interface UpdateCustomerData {
  (customerId: string, data: UpdatePersonRequestData): Promise<updateCustomerResponseData>;
}

export interface UpdatePersonRequestData {
  lastName?: string;
  firstName?: string;
  email?: string;
  phone?: string;
  countryCode?: string;
}

export interface updateCustomerResponseData {
  status: boolean;
  message: string;
  data: {
    id: string;
    createdAt: string;
    updatedAt: string;
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    countryCode: string;
    blacklist: boolean;
    transactions: any[];
  };
}

export interface ListCustomersData {
  (data: { page?: number; take?: number }): Promise<ListCustomersResponseData>;
}

export interface ListCustomersResponseData {
  status: boolean;
  message: string;
  data: {
    id: string;
    createdAt: string;
    updatedAt: string;
    firstName: string | null;
    lastName: string | null;
    email: string;
    phone: string | null;
    countryCode: string | null;
    customerId: string;
    blacklist: boolean;
    companyId: string | null;
  }[];
  meta: {
    page: number;
    take: number;
    itemCount: number;
    pageCount: number;
    hasPreviousPage: boolean;
    hasNextPage: boolean;
  };
}

// Beneficiaries

export interface GetSupportedCountriesData {
  (): Promise<GetSupportedCountriesResponseData>;
}

export interface GetSupportedCountriesResponseData {
  status: boolean;
  message: string;
  data: {
    code: string;
    name: string;
    flag: string;
    dialCode: string;
    paymentMethods: string[];
    currencies: string[];
  }[];
}

export interface GetCountryRequirementsData {
  (countryCode: string): Promise<GetCountryRequirementsResponseData>;
}

export interface GetCountryRequirementsResponseData {
  status: boolean;
  message: string;
  data: CountryRequirements;
}

export interface CountryRequirements {
  code: string;
  name: string;
  flag: string;
  dialCode: string;
  destination: {
    MOBILEMONEY: {
      name: string;
      type: string;
      required: boolean;
      const?: string;
      enum?: string[];
      pattern?: string;
    }[];
  };
}

export interface AddBeneficiaryData {
  (data: AddBeneficiaryRequestData): Promise<AddBeneficiaryResponseData>;
}

export interface AddBeneficiaryRequestData {
  reference: string;
  country: string;
  callbackUrl: string;
  currency: string;
  destination: {
    [key: string]: any;
  };
  customerEmail: string;
}

export interface AddBeneficiaryResponseData {
  status: boolean;
  message: string;
  data: Beneficiary;
}

export interface GetBeneficiaryData {
  (beneficiaryId: string): Promise<GetBeneficiaryResponseData>;
}

export interface GetBeneficiaryResponseData {
  status: boolean;
  message: string;
  data: Beneficiary;
}

export interface Beneficiary {
  id: string;
  createdAt: string;
  updatedAt: string;
  reference: string;
  status: string;
  country: string;
  currency: string;
  destination: {
    city?: string;
    type: string;
    state?: string;
    sender?: any;
    country?: string;
    network?: string;
    bankCode?: string;
    bankName?: string;
    accountName: string;
    accountNumber: string;
    postCode?: string;
    accountType?: string;
    bankAddress?: string;
    beneficiary?: any;
    routingNumber?: string;
    remittancePurpose?: string;
  };
}

export interface ListBeneficiaryData {
  (): Promise<ListBeneficiaryResponseData>;
}

export interface Beneficiaries {
  id: string;
  createdAt: string;
  updatedAt: string;
  reference: string;
  status: string;
  country: string;
  currency: string;
  destination: {
    type: string;
    bankCode: string;
    accountName: string;
    accountNumber: string;
  };
}

export interface ListBeneficiaryResponseData {
  status: boolean;
  message: string;
  data: {
    beneficiaries: Beneficiaries[];
    meta: {
      page: number;
      take: number;
      itemCount: number;
      pageCount: number;
      hasPreviousPage: boolean;
      hasNextPage: boolean;
    };
  };
}

export interface ListSupportedBanksData {
  (country: string, currency: string): Promise<ListSupportedBanksResponseData>;
}

export interface ListSupportedBanksResponseData {
  status: boolean;
  message: string;
  data: {
    id: number;
    code: string;
    name: string;
    currency: string;
  }[];
}

// PAYOUTS

export interface InitiatePayoutData {
  (data: InitiatePayoutRequestData): Promise<InitiatePayoutResponseData>;
}

export interface InitiatePayoutRequestData {
  amount: number;
  reference: string;
  customerEmail: string;
  description: string;
  beneficiaryId: string;
  sourceWalletCurrency?: string; // Defaults to USD, Wallet from which payout is to be initiated
  callbackUrl: string;
}

export interface InitiatePayoutResponseData {
  status: boolean;
  message: string;
  data: {
    id: string;
    createdAt: string;
    updatedAt: string;
    companyId: string;
    customerId: string;
    centFees: number;
    type: string;
    reference: string;
    channel: string;
    description: string;
    status: string;
    action: string;
    fees: number;
    amount: number;
    centAmount: number;
    spotPrice: number;
  };
}

export interface FinalizePayoutData {
  (transactionId: string): Promise<FinalizePayoutResponseData>;
}

export interface FinalizePayoutResponseData {
  status: boolean;
  message: string;
  data: {
    id: string;
    description: string;
    createdAt: string;
    updatedAt: string;
    reference: string;
    exchangeRate: string;
    amount: string;
    action: string;
    fees: string;
    type: string;
    status: string;
    channel: string;
    companyId: string;
    customerId: string;
    beneficiary: string;
    payoutAmount: number;
    payoutCurrency: string;
  };
}

export interface AttachPayoutDocumentData {
  (payoutId: string, fileBuffer: Buffer, fileName: string, name: string, type: string): Promise<AttachPayoutDocumentResponseData>;
}

export interface AttachPayoutDocumentResponseData {
  status: boolean;
  message: string;
}

// EXCHANGE RATES

export interface GetAllExchangeRatesData {
  (): Promise<GetAllExchangeRatesResponseData>;
}

export interface GetAllExchangeRatesResponseData {
  status: boolean;
  message: string;
  data: {
    [key: string]: {
      currency: string;
      sellRate: number;
      buyRate: number;
    };
  };
}

export interface GetExchangeRateByCurrencyData {
  (currency: string): Promise<GetExchangeRateByCurrencyResponseData>;
}

export interface GetExchangeRateByCurrencyResponseData {
  status: boolean;
  message: string;
  data: {
    currency: string;
    sellRate: number;
    buyRate: number;
  };
}

export interface ListTransactionsData {
  (data: { page?: number; take?: number }): Promise<ListTransactionsResponseData>;
}

export interface ListTransactionsResponseData {
  status: boolean;
  message: string;
  data: {
    transactions: {
      id: string;
      type: string;
      fees: string;
      action: string;
      amount: string;
      status: string;
      channel: string;
      createdAt: string;
      updatedAt: string;
      reference: string;
      companyId: string;
      exchangeRate: string;
      balanceAfter: string;
      balanceBefore: string;
      description: string;
      currency: string;
      beneficiary?: {
        type: string;
        network: string;
        accountName: string;
        accountNumber: string;
      };
      payoutAmount?: number;
      payoutCurrency?: string;
      payoutUsdAmount: string;
    }[];
    meta: {
      page: number;
      take: number;
      itemCount: number;
      pageCount: number;
      hasPreviousPage: boolean;
      hasNextPage: boolean;
    };
  };
}

export interface GetTransactionsData {
  (transactionId: string): Promise<GetTransactionsResponseData>;
}

export interface GetTransactionsResponseData {
  status: boolean;
  message: string;
  data: {
    id: string;
    type: string;
    fees: string;
    action: string;
    amount: string;
    status: string;
    channel: string;
    createdAt: string;
    updatedAt: string;
    reference: string;
    companyId: string;
    exchangeRate: string;
    balanceAfter: string;
    balanceBefore: string;
    description: string;
    currency: string;
    beneficiary?: {
      type: string;
      network: string;
      accountName: string;
      accountNumber: string;
    };
    payoutAmount?: number;
    payoutCurrency?: string;
    payoutUsdAmount: string;
  };
}

export interface GetWalletsData {
  (): Promise<GetWalletsResponseData>;
}

export interface GetWalletsResponseData {
  status: boolean;
  message: string;
  data: {
    id: string;
    createdAt: string;
    updatedAt: string;
    name: string;
    active: boolean;
    description: string;
    currency: string;
    type: string;
    balance: {
      usd: number;
      highestDenomination?: number;
      lowerDenomination?: number;
    };
  }[];
}

export interface InitializeSwapData {
  (data: InitializeSwapRequestData): Promise<InitializeSwapResponseData>;
}

export interface InitializeSwapRequestData {
  sourceCurrency: string;
  amount: number;
  targetCurrency: string;
}

export interface InitializeSwapResponseData {
  status: boolean;
  message: string;
  data: {
    sourceAmount: string;
    targetAmount: string;
    id: string;
    fee: string;
    amount: string;
    createdAt: string;
    usdAmount: string;
    updatedAt: string;
    expiration: string;
    sourceCurrency: string;
    targetCurrency: string;
    expirationInSec: string;
    conversionRate: {
      amount: string;
      currency: string;
    };
  };
}

export interface FinalizeSwapData {
  (swapId: string): Promise<FinalizeSwapResponseData>;
}

export interface FinalizeSwapResponseData {
  status: boolean;
  message: string;
  data: {
    id: string;
    createdAt: string;
    updatedAt: string;
    reference: string;
    description: string;
    balanceAfter: number;
    amount: number;
    centAmount: number;
    fees: number;
    centFees: number;
    spotPrice: string;
    action: string;
    type: string;
    status: string;
    channel: string;
    companyId: string;
  };
}

// VIRTUAL CARDS

export interface RegisterVirtualCardUserData {
  (data: RegisterVirtualCardUserRequestData): Promise<RegisterVirtualCardUserResponseData>;
}

export interface RegisterVirtualCardUserRequestData {
  customerEmail: string;
  idNumber: string;
  idType: string;
  firstName: string;
  lastName: string;
  phoneNumber: string;
  country?: string;
  houseNumber?: string;
  idImage?: string;
  city: string;
  state: string;
  zipCode: string;
  line1: string;
  houseName?: string;
  bvn: string;
  userPhoto: string;
  dateOfBirth?: string; // Optional, required only for Ghanaian customers
  cardBrand: string;
}

export interface RegisterVirtualCardUserResponseData {
  status: boolean;
  message: string;
  data: {
    id: string;
    createdAt: string;
    updatedAt: string;
    customerEmail: string;
    firstName: string;
    idNumber: string;
    idType: string;
    lastName: string;
    phoneNumber: string;
    userPhoto: string;
    customerId: string;
    line1: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
    houseNumber: string;
    dateOfBirth: string;
    idImage: string;
    cardBrand: string;
    kycPassed: boolean;
  };
}

export interface CreateCardData {
  (data: CreateCardRequestData): Promise<CreateCardResponseData>;
}

export interface CreateCardRequestData {
  customerEmail: string;
  firstName: string;
  lastName: string;
  cardBrand: string;
  cardType: string;
  amount: number;
  reference: string;
}

export interface CreateCardResponseData {
  status: boolean;
  message: string;
  data: {
    id: string;
    createdAt: string;
    updatedAt: string;
    cardType: string;
    cardBrand: string;
    cardUserId: string;
    reference: string;
    createdStatus: string;
    customerId: string | null;
  };
}

export interface TopUpCardData {
  (data: TopUpCardInputData): Promise<TopUpCardResponseData>;
}

export interface TopUpCardInputData {
  amount: number;
  cardId: string;
  reference: string;
}

export type TransactionStatus = 'pending' | 'completed' | 'failed' | 'in_progress';
export type TransactionType = 'credit' | 'debit';
export type TransactionMethod = 'topup' | 'purchase' | 'refund' | 'transfer';

export interface TopUpCardResponseData {
  status: true;
  message: string;
  data: TopUpCardTransactionData;
}

export interface TopUpCardTransactionData {
  id: string;
  createdAt: string; // ISO 8601 date string
  updatedAt: string; // ISO 8601 date string
  amount: number;
  centAmount: number;
  type: TransactionType;
  method: TransactionMethod;
  status: TransactionStatus;
  currency: string;
  reference: string;
  cardId: string;
}

export interface ListCardsInputData {
  order?: string;
  page?: number;
  take?: number;
}

export interface ListCardsResponseData {
  status: boolean;
  message: string;
  data: {
    cards: {
      id: string;
      createdAt: string;
      updatedAt: string;
      last4: string;
      cardName: string;
      cardType: string;
      cardBrand: string;
      expiry: string;
      status: string;
      valid: string;
      reference: string;
      createdStatus: string;
      customerId: string | null;
    }[];
    meta: {
      page: number;
      take: number;
      itemCount: number;
      pageCount: number;
      hasPreviousPage: boolean;
      hasNextPage: boolean;
    };
  };
}

export interface ListCardsData {
  (data: ListCardsInputData): Promise<ListCardsResponseData>;
}

export interface ListCardUsersData {
  (data: ListCardUsersInputData): Promise<ListCardUsersResponseData>;
}

export interface ListCardUsersInputData {
  order?: string;
  page?: number;
  take?: number;
}

export interface ListCardUsersResponseData {
  status: boolean;
  message: string;
  data: {
    cardUsers: {
      id: string;
      createdAt: string;
      updatedAt: string;
      customerEmail: string;
      firstName: string;
      idNumber: string;
      idType: string;
      lastName: string;
      phoneNumber: string;
      userPhoto: string | null;
      customerId: string;
      line1: string;
      city: string;
      state: string;
      zipCode: string;
      country: string;
      bvn: string;
      houseNumber: string;
      idImage: string;
      kycPassed: boolean | null;
    }[];
    meta: {
      page: number;
      take: number;
      itemCount: number;
      pageCount: number;
      hasPreviousPage: boolean;
      hasNextPage: boolean;
    };
  };
}

export interface CardUser {
  id: string;
  createdAt: string;
  updatedAt: string;
  customerEmail: string;
  firstName: string;
  idNumber: string;
  idType: string;
  lastName: string;
  phoneNumber: string;
  userPhoto: string | null;
  customerId: string;
  line1: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  bvn: string;
  houseNumber: string;
  idImage: string;
  kycPassed: boolean | null;
}

export interface FetchCardUserData {
  (cardUserId: string): Promise<FetchCardUserResponseData>;
}

export interface FetchCardUserResponseData {
  status: boolean;
  message: string;
  data: CardUser;
}

export interface FetchCardData {
  (cardId: string): Promise<FetchCardResponseData>;
}

export interface FetchCardResponseData {
  status: boolean;
  message: string;
  data: CardDetails;
}

export interface CardDetails {
  id: string;
  createdAt: string;
  updatedAt: string;
  balance: number;
  cardNumber: string;
  last4: string;
  cardName: string;
  cardType: string;
  cardBrand: string;
  cvv2: string;
  expiry: string;
  status: string;
  cardUserId: string;
  valid: string;
  reference: string;
  createdStatus: string;
  customerId: string | null;
  customerEmail: string;
  billingAddress: BillingAddress;
}

export interface BillingAddress {
  city: string;
  street: string;
  country: string;
  zipCode: string;
  countryCode: string;
}

export interface ListCardTransactionsData {
  (cardId: string, data?: { order?: string; page?: number; take?: number }): Promise<ListCardTransactionsResponseData>;
}

export interface ListCardTransactionsResponseData {
  status: boolean;
  message: string;
  data: {
    cardTransactions: CardTransaction[];
    meta: {
      page: number;
      take: number;
      itemCount: number;
      pageCount: number;
      hasPreviousPage: boolean;
      hasNextPage: boolean;
    };
  };
}

export interface CardTransaction {
  id: string;
  createdAt: string;
  updatedAt: string;
  amount: string;
  centAmount: string;
  type: string;
  method: string;
  narrative: string | null;
  status: string;
  currency: string;
  reference: string;
  cardId: string;
}

export interface ListTransactionsOnCardData {
  (data?: { order?: string; page?: number; take?: number }): Promise<ListTransactionsOnCardDataResponseData>;
}

export interface ListTransactionsOnCardDataResponseData {
  status: boolean;
  message: string;
  data: {
    cardTransactions: CardTransaction[];
    meta: {
      page: number;
      take: number;
      itemCount: number;
      pageCount: number;
      hasPreviousPage: boolean;
      hasNextPage: boolean;
    };
  };
}

export interface WithdrawFromCardData {
  (data: WithdrawFromCardRequestData): Promise<WithdrawFromCardResponseData>;
}

export interface WithdrawFromCardRequestData {
  amount: number;
  cardId: string;
  reference: string;
}

export interface WithdrawFromCardResponseData {
  status: boolean;
  message: string;
  data: CardTransaction;
}

export interface FreezeCardData {
  (data: FreezeCardRequestData): Promise<FreezeCardResponseData>;
}

export interface FreezeCardRequestData {
  cardId: string;
}

export interface FreezeCardResponseData {
  status: boolean;
  message: string;
  data: CardDetails;
}

export interface UnfreezeCardData {
  (data: UnfreezeCardRequestData): Promise<UnfreezeCardResponseData>;
}

export interface UnfreezeCardRequestData {
  cardId: string;
}

export interface UnfreezeCardResponseData {
  status: boolean;
  message: string;
  data: CardDetails;
}

export interface MockCardTransactionData {
  (data: MockCardTransactionRequestData): Promise<MockCardTransactionResponseData>;
}

export interface MockCardTransactionRequestData {
  cardId: string;
  amount: string;
  type?: string;
}

export interface MockCardTransactionResponseData {
  status: boolean;
  message: string;
}

export interface TerminateCardData {
  (data: TerminateCardRequestData): Promise<TerminateCardResponseData>;
}

export interface TerminateCardRequestData {
  cardId: string;
}

export interface TerminateCardResponseData {
  status: boolean;
  message: string;
  data: CardDetails;
}

//VIRTUAL ACCOUNTS

export interface CreateVirtualAccountData {
  (data: CreateVirtualAccountRequestData): Promise<CreateVirtualAccountResponseData>;
}

export interface CreateVirtualAccountRequestData {
  firstName: string;
  lastName: string;
  bvn: string;
  dateOfBirth?: string;
  customerEmail: string;
  reference: string;
  bank: string;
  phoneNumber: string;
}

export interface CreateVirtualAccountResponseData {
  status: boolean;
  message: string;
  data: VirtualAccount;
}

export interface VirtualAccount {
  id: string;
  createdAt: string;
  updatedAt: string;
  currency: string;
  bank: string;
  customerId: string;
  bankName: string;
  reference: string;
  accountName: string;
  accountNumber: string;
  status: string;
}

export interface GetVirtualAccountData {
  (id: string): Promise<GetVirtualAccountResponseData>;
}

export interface GetVirtualAccountResponseData {
  status: boolean;
  message: string;
  data: VirtualAccount;
}

export interface GetAllVirtualAccountsData {
  (data?: { order?: string; page?: number; take?: number }): Promise<GetAllVirtualAccountsResponseData>;
}

export interface GetAllVirtualAccountsResponseData {
  status: boolean;
  message: string;
  data: {
    virtualAccounts: VirtualAccount[];
    meta: {
      page: number;
      take: number;
      itemCount: number;
      pageCount: number;
      hasPreviousPage: boolean;
      hasNextPage: boolean;
    };
  };
}

export interface GetAllVirtualAccountTransactionsData {
  (id: string, data?: { order?: string; page?: number; take?: number }): Promise<GetAllVirtualAccountTransactionsResponseData>;
}

export interface GetAllVirtualAccountTransactionsResponseData {
  status: boolean;
  message: string;
  data: {
    transactions: VirtualAccountTransaction[];
    meta: {
      page: number;
      take: number;
      itemCount: number;
      pageCount: number;
      hasPreviousPage: boolean;
      hasNextPage: boolean;
    };
  };
}

export interface VirtualAccountTransaction {
  id: string;
  type: string;
  fees: string;
  action: string;
  amount: string;
  status: string;
  channel: string;
  createdAt: string;
  updatedAt: string;
  reference: string;
  companyId: string;
  exchangeRate: string;
  balanceAfter: string;
  balanceBefore: string;
  description: string;
  currency: string;
  payoutUsdAmount: string;
}

export interface InitializeCollectionData {
  (data: InitializeCollectionRequestData): Promise<InitializeCollectionResponseData>;
}

export interface InitializeCollectionRequestData {
  country: string;
  currency: string;
  customerEmail: string;
  amount: number;
  reference: string;
  description: string;
  payload: any;
}

export interface InitializeCollectionResponseData {
  status: boolean;
  message: string;
  data: CollectionData;
}

export interface CollectionData {
  accountName: string;
  accountNumber: string;
  type: string;
  bankName: string;
  description: string;
  customerId: string;
  createdAt: string;
  updatedAt: string;
  reference: string;
  companyId: string;
  channel: string;
  amount: number;
  currency: string;
  action: string;
  status: string;
  fees: number;
  id: string;
  expiryInSeconds: number;
  expiryDate: string;
}
