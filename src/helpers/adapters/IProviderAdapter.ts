import * as UnifiedTypes from '../../interfaces/unified';
import * as HifiBridgeInterfaces from '../../interfaces/hifi-bridge';
import * as GraphInterfaces from '../../interfaces/graph';
import * as BrailInterfaces from '../../interfaces/brails';
import { Types } from 'mongoose';
import workspace from 'src/api/v1/routes/workspace';

export interface IProviderAdapter {
  // ==================== USER MANAGEMENT ====================
  createUser(data: UnifiedTypes.CreateIndividualUserInput, workspaceId: string): Promise<UnifiedTypes.CreateUserResponse>;
  createBusiness(data: UnifiedTypes.CreateBusinessUserInput, workspaceId: string): Promise<UnifiedTypes.CreateBusinessResponse>;
  getUser(userId: string, workspaceId: string): Promise<UnifiedTypes.UnifiedUser>;
  listUsers(workspaceId: string, filters?: any): Promise<UnifiedTypes.UnifiedUser[]>;
  updateUser(workspaceId: string, userId: string, data: Partial<UnifiedTypes.UnifiedUser>): Promise<UnifiedTypes.UnifiedUser>;

  // ==================== KYC MANAGEMENT ====================
  listAllKycStatuses(
    data: {
      userId?: string;
      createdAfter?: Date;
      createdBefore?: Date;
      status?: string;
      limit?: number;
      skip?: number;
    },
    workspaceId: string
  ): Promise<UnifiedTypes.UnifiedKyc[]>;
  retrieveKycInfo(userId: string, workspaceId: string): Promise<HifiBridgeInterfaces.RetrieveKycInfoResponse>;
  retrieveKycStatus(userId: string, rails: HifiBridgeInterfaces.RailsEnum, workspaceId: string): Promise<UnifiedTypes.KycStatus>;
  retrieveKycRequirements(
    workspaceId: string,
    userId: string,
    rails: HifiBridgeInterfaces.RailsEnum
  ): Promise<UnifiedTypes.KycRequirements>;
  updateKyc(
    workspaceId: string,
    userId: string,
    data: HifiBridgeInterfaces.IndividualKycUpdate | HifiBridgeInterfaces.BusinessKycUpdate
  ): Promise<any>;
  submitKyc(
    workspaceId: string,
    userId: string,
    data: HifiBridgeInterfaces.SubmitKycRequest
  ): Promise<HifiBridgeInterfaces.SubmitKycResponse>;
  upgradePersonKyc(
    workspaceId: string,
    userId: string,
    data: GraphInterfaces.UpgradePersonKycRequestData
  ): Promise<UnifiedTypes.UnifiedUser>;
  getSupportedCountries(): Promise<BrailInterfaces.GetSupportedCountriesResponseData>;
  getCountryRequirements(countryCode: string): Promise<BrailInterfaces.GetCountryRequirementsResponseData>;
  generateKycLink(
    workspaceId: string,
    userId: string,
    data: HifiBridgeInterfaces.KycLinkForUnlockingRails
  ): Promise<HifiBridgeInterfaces.KycLinkObject>;
  // ==================== DOCUMENTS & UBOS ====================
  listAllDocuments(entityId: string, workspaceId: string): Promise<UnifiedTypes.UnifiedDocument[]>;
  retrieveDocument(documentId: string, entityId: string, workspaceId: string): Promise<UnifiedTypes.UnifiedDocument>;
  createDocument(
    workspaceId: string,
    entityId: string,
    data: UnifiedTypes.CreateDocumentInput
  ): Promise<UnifiedTypes.UnifiedDocument>;
  createMultipleDocuments(
    workspaceId: string,
    entityId: string,
    documents: UnifiedTypes.CreateDocumentInput[]
  ): Promise<UnifiedTypes.UnifiedDocument[]>;
  updateDocument(
    workspaceId: string,
    id: string,
    data: Partial<UnifiedTypes.UnifiedDocument>
  ): Promise<UnifiedTypes.UnifiedDocument>;
  deleteDocument(workspaceId: string, documentId: string): Promise<void>;

  listUbo(workspaceId: string, entityId: string): Promise<UnifiedTypes.UnifiedUbo[]>;
  fetchUbo(workspaceId: string, uboId: string): Promise<UnifiedTypes.UnifiedUbo>;
  createUbo(workspaceId: string, entityId: string, data: UnifiedTypes.UnifiedUbo): Promise<UnifiedTypes.UnifiedUbo>;
  updateUbo(workspaceId: string, uboId: string, data: Partial<UnifiedTypes.UnifiedUbo>): Promise<UnifiedTypes.UnifiedUbo>;
  deleteUbo(workspaceId: string, uboId: string): Promise<void>;

  // ==================== BANK ACCOUNTS ====================
  listBankAccounts(
    workspaceId: string,
    data: UnifiedTypes.ListBankAccountsRequestData,
    userId?: string
  ): Promise<UnifiedTypes.UnifiedBankAccount[]>;
  getBankAccount(workspaceId: string, accountId: string): Promise<UnifiedTypes.UnifiedBankAccount>;
  createBankAccount(workspaceId: string, userId: string, data: any): Promise<UnifiedTypes.UnifiedBankAccount>;
  updateBankAccount(
    workspaceId: string,
    accountId: string,
    data: Partial<UnifiedTypes.UnifiedBankAccount>
  ): Promise<UnifiedTypes.UnifiedBankAccount>;
  deleteBankAccount(workspaceId: string, accountId: string): Promise<void>;

  // Whitelist Accounts
  addWhitelistAccount(
    workspaceId: string,
    accountId: string,
    data: UnifiedTypes.AddWhitelistAccountsInput
  ): Promise<UnifiedTypes.WhitelistAccount>;
  listWhitelistAccounts(workspaceId: string, accountId: string): Promise<UnifiedTypes.WhitelistAccount[]>;
  removeWhitelistAccount(workspaceId: string, accountId: string, whitelistAccountId: string): Promise<void>;
  clearWhitelistAccounts(workspaceId: string, accountId: string): Promise<void>;
  resolveBankAccount(
    data: GraphInterfaces.ResolveBankAccountRequestData
  ): Promise<GraphInterfaces.ResolveBankAccountResponseData>;

  // ==================== VIRTUAL ACCOUNTS ====================
  getAllVirtualAccounts(
    workspaceId: string,
    filters?: UnifiedTypes.ListVirtualAccountsRequestData
  ): Promise<UnifiedTypes.UnifiedVirtualAccount[]>;
  getVirtualAccount(workspaceId: string, accountId: string): Promise<UnifiedTypes.UnifiedVirtualAccount>;
  createVirtualAccount(
    workspaceId: string,
    userId: string,
    data: UnifiedTypes.CreateVirtualAccountInput
  ): Promise<UnifiedTypes.UnifiedVirtualAccount>;

  createUserAndVirtualAccount(
    workspaceId: string,
    data: UnifiedTypes.CreateVirtualAccountInput
  ): Promise<{ user: UnifiedTypes.UnifiedUser; virtualAccount: UnifiedTypes.UnifiedVirtualAccount }>;
  updateVirtualAccount(
    workspaceId: string,
    accountId: string,
    data: Partial<UnifiedTypes.UnifiedVirtualAccount>
  ): Promise<UnifiedTypes.UnifiedVirtualAccount>;
  deactivateVirtualAccount(workspaceId: string, accountId: string): Promise<void>;
  reactivateVirtualAccount(workspaceId: string, accountId: string): Promise<void>;
  simulateDepositToVirtualAccount(
    workspaceId: string,
    accountId: string,
    data: any
  ): Promise<HifiBridgeInterfaces.SimulateVirtualAccountDepositRequestData>;
  getAllVirtualAccountTransactions(
    workspaceId: string,
    data: UnifiedTypes.ListVirtualAccountTransactionsRequestData
  ): Promise<UnifiedTypes.UnifiedVirtualAccountTransaction[]>;

  // ==================== CARDS ====================
  createCard(workspaceId: string, userId: string, data: UnifiedTypes.CreateCardInput): Promise<UnifiedTypes.UnifiedCard>;
  getCard(workspaceId: string, cardId: string): Promise<UnifiedTypes.UnifiedCard>;
  listCards(workspaceId: string, filters?: UnifiedTypes.ListCardsRequestData): Promise<UnifiedTypes.UnifiedCard[]>;
  fundCard(workspaceId: string, data: UnifiedTypes.FundCardInput): Promise<UnifiedTypes.UnifiedTransaction>;
  withdrawFromCard(workspaceId: string, data: UnifiedTypes.WithdrawFromCardInput): Promise<UnifiedTypes.UnifiedTransaction>;
  freezeCard(workspaceId: string, cardId: string): Promise<UnifiedTypes.UnifiedCard>;
  unfreezeCard(workspaceId: string, cardId: string): Promise<UnifiedTypes.UnifiedCard>;
  updateSecureSettings(
    workspaceId: string,
    cardId: string,
    data: UnifiedTypes.UpdateCardSecureSettingsInput
  ): Promise<UnifiedTypes.UnifiedCard>;
  terminateCard(workspaceId: string, cardId: string): Promise<void>;

  // Card Users
  registerVirtualCardUser(
    workspaceId: string,
    data: UnifiedTypes.RegisterVirtualCardUserInput
  ): Promise<UnifiedTypes.UnifiedCardUser>;
  listCardUsers(workspaceId: string): Promise<UnifiedTypes.UnifiedCardUser[]>;
  getCardUser(workspaceId: string, cardUserId: string): Promise<UnifiedTypes.UnifiedCardUser>;

  // ==================== WALLETS ====================
  retrieveWalletBalance(
    workspaceId: string,
    userId: string,
    chain?: string,
    currency?: string
  ): Promise<UnifiedTypes.UnifiedWalletBalance>;
  addWallets(workspaceId: string, userId: string, chains: string[]): Promise<UnifiedTypes.UnifiedUser>;

  // External Wallets
  listExternalWallets(
    workspaceId: string,
    userId: string,
    filters?: UnifiedTypes.ListExternalWalletsRequestData
  ): Promise<UnifiedTypes.UnifiedExternalWallet[]>;
  retrieveExternalWallet(
    workspaceId: string,
    userId: string,
    externalWalletId: string
  ): Promise<UnifiedTypes.UnifiedExternalWallet>;
  createExternalWallet(
    workspaceId: string,
    userId: string,
    data: { address: string; chain: string; name: string; referenceId: string }
  ): Promise<UnifiedTypes.UnifiedExternalWallet>;

  // Wallet Deposits
  listWalletDeposits(
    workspaceId: string,
    userId: string,
    filters: UnifiedTypes.ListWalletDepositsRequestData
  ): Promise<UnifiedTypes.UnifiedWalletDeposit[]>;
  retrieveWalletDeposit(workspaceId: string, userId: string, depositId: string): Promise<UnifiedTypes.UnifiedWalletDeposit>;

  // Wallet Accounts (Graph specific)
  listWalletAccounts(
    workspaceId: string,
    filters?: UnifiedTypes.ListWalletAccountsRequestData
  ): Promise<UnifiedTypes.UnifiedWalletAccount[]>;
  fetchWalletAccount(workspaceId: string, accountId: string): Promise<UnifiedTypes.UnifiedWalletAccount>;

  // Deposits (Graph specific)
  fetchDeposit(workspaceId: string, depositId: string): Promise<UnifiedTypes.UnifiedDeposit>;
  listDeposits(workspaceId: string, filters?: UnifiedTypes.ListDepositsRequestData): Promise<UnifiedTypes.UnifiedDeposit[]>;
  mockDeposit(workspaceId: string, data: UnifiedTypes.MockDepositInput): Promise<string>;

  // Brails Wallet
  getWallets(workspaceId: string): Promise<any>;
  initializeCollection(workspaceId: string, data: BrailInterfaces.InitializeCollectionRequestData): Promise<any>;

  // ==================== TRANSACTIONS ====================
  getAllTransactions(
    workspaceId: string,
    filters?: UnifiedTypes.ListTransactionsRequestData
  ): Promise<UnifiedTypes.UnifiedTransaction[]>;
  getTransaction(workspaceId: string, transactionId: string): Promise<UnifiedTypes.UnifiedTransaction>;

  // ==================== CRYPTO TRANSFERS ====================
  createCryptoTransfer(
    workspaceId: string,
    data: UnifiedTypes.CreateCryptoTransferInput
  ): Promise<UnifiedTypes.UnifiedTransaction>;
  createBatchCryptoTransfer(
    workspaceId: string,
    data: UnifiedTypes.CreateBatchCryptoTransferInput
  ): Promise<UnifiedTypes.UnifiedTransaction>;

  // ==================== BRIDGING REQUESTS ====================
  listBridgingRequests(
    workspaceId: string,
    filters?: UnifiedTypes.ListBridgingRequestsRequestData
  ): Promise<UnifiedTypes.UnifiedBridgingRequest[]>;
  retrieveBridgingRequest(workspaceId: string, transferId: string): Promise<UnifiedTypes.UnifiedBridgingRequest>;
  createBridgingRequest(
    workspaceId: string,
    data: UnifiedTypes.CreateBridgingRequestInput
  ): Promise<UnifiedTypes.UnifiedBridgingRequest>;
  acceptBridgingRequest(workspaceId: string, transferId: string): Promise<UnifiedTypes.UnifiedBridgingRequest>;

  // ==================== SWAPS ====================
  listSwaps(workspaceId: string, filters?: UnifiedTypes.ListSwapsRequestData): Promise<UnifiedTypes.UnifiedSwap[]>;
  retrieveSwap(workspaceId: string, swapId: string): Promise<UnifiedTypes.UnifiedSwap>;
  createSwap(workspaceId: string, data: UnifiedTypes.CreateSwapInput): Promise<UnifiedTypes.UnifiedSwap>;
  acceptSwap(workspaceId: string, swapId: string): Promise<UnifiedTypes.UnifiedSwap>;
  initializeSwap(workspaceId: string, data: UnifiedTypes.InitializeSwapInput): Promise<UnifiedTypes.UnifiedSwap>;
  finalizeSwap(workspaceId: string, swapId: string): Promise<UnifiedTypes.UnifiedSwap>;

  // ==================== PAYOUTS / OFFRAMPS ====================
  // Payout Destinations
  createPayoutDestination(
    workspaceId: string,
    integrationUserId: string,
    data: UnifiedTypes.CreatePayoutDestinationInput
  ): Promise<UnifiedTypes.UnifiedPayoutDestination>;
  listPayoutDestinations(workspaceId: string, userId?: string): Promise<UnifiedTypes.UnifiedPayoutDestination[]>;
  fetchPayoutDestination(workspaceId: string, destinationId: string): Promise<UnifiedTypes.UnifiedPayoutDestination>;

  // Payouts
  createPayout(
    workspaceId: string,
    integrationUserId: string,
    data: UnifiedTypes.CreatePayoutInput
  ): Promise<
    UnifiedTypes.UnifiedPayout | { unifiedPayout: UnifiedTypes.UnifiedPayout; transaction: UnifiedTypes.UnifiedTransaction }
  >;
  fetchPayout(workspaceId: string, payoutId: string): Promise<UnifiedTypes.UnifiedPayout>;
  listPayouts(workspaceId: string, filters?: UnifiedTypes.ListPayoutsRequestData): Promise<UnifiedTypes.UnifiedPayout[]>;
  finalizePayout(workspaceId: string, transactionId: string): Promise<UnifiedTypes.UnifiedPayout>;
  attachPayoutDocument(payoutId: string, fileBuffer: Buffer, fileName: string, name: string, type: string): Promise<void>;

  // Offramps
  listOfframps(workspaceId: string, filters?: UnifiedTypes.ListPayoutsRequestData): Promise<UnifiedTypes.UnifiedPayout[]>;
  retrieveOfframp(workspaceId: string, transferId: string): Promise<UnifiedTypes.UnifiedPayout>;
  retrieveOfframpRate(data: UnifiedTypes.RetrieveOfframpRateInput): Promise<UnifiedTypes.UnifiedOfframpRate>;
  createOfframp(
    workspaceId: string,
    integrationUserId: string,
    data: UnifiedTypes.CreatePayoutInput
  ): Promise<UnifiedTypes.UnifiedPayout>;
  acceptOfframpQuote(workspaceId: string, transferId: string): Promise<UnifiedTypes.UnifiedPayout>;

  //On-ramps
  createOnramp(
    workpsaceId: string,
    data: HifiBridgeInterfaces.CreateOnrampRequestData
  ): Promise<HifiBridgeInterfaces.OnrampResponseData>;
  // Beneficiaries
  addBeneficiary(workspaceId: string, data: any): Promise<UnifiedTypes.UnifiedBeneficiary>;
  getBeneficiary(workspaceId: string, beneficiaryId: string): Promise<UnifiedTypes.UnifiedBeneficiary>;
  listBeneficiaries(workspaceId: string): Promise<UnifiedTypes.UnifiedBeneficiary[]>;

  // Supported Banks
  listSupportedBanks(country: string, currency: string): Promise<UnifiedTypes.UnifiedSupportedBank[]>;

  // ==================== EXCHANGE RATES ====================
  getAllExchangeRates(workspaceId: string): Promise<any>;
  getExchangeRateByCurrency(
    workspaceId: string,
    fromCurrency: string,
    toCurrency: string
  ): Promise<UnifiedTypes.UnifiedOfframpRate>;

  // ==================== HiFi Bridge UNIQUE Methods ====================
  listPendingTransferApprovals(
    workspaceId: string,
    filters?: HifiBridgeInterfaces.ListPendingTransferApprovalsRequestData
  ): Promise<HifiBridgeInterfaces.ListPendingTransferApprovalsResponseData>;
  getTransferApproval(workspaceId: string, transferId: string): Promise<HifiBridgeInterfaces.GetTransferApprovalResponseData>;
  approveTransfer(
    workspaceId: string,
    transferId: string,
    data: HifiBridgeInterfaces.ApproveTransferRequestData
  ): Promise<HifiBridgeInterfaces.ApproveTransferResponseData>;
  rejectTransfer(
    workspaceId: string,
    transferId: string,
    data: HifiBridgeInterfaces.RejectTransferRequestData
  ): Promise<HifiBridgeInterfaces.RejectTransferResponseData>;
  listSettlementRules(
    workspaceId: string,
    filters?: HifiBridgeInterfaces.ListSettlementRulesRequestData
  ): Promise<HifiBridgeInterfaces.ListSettlementRulesResponseData>;
  retrieveSettlementRule(workspaceId: string, ruleId: string): Promise<HifiBridgeInterfaces.SettlementRuleResponse>;
  createSettlementRule(
    workspaceId: string,
    data: HifiBridgeInterfaces.CreateSettlementRuleRequestData
  ): Promise<HifiBridgeInterfaces.SettlementRuleResponse>;
  updateSettlementRule(
    workspaceId: string,
    ruleId: string,
    data: HifiBridgeInterfaces.UpdateSettlementRuleRequestData
  ): Promise<HifiBridgeInterfaces.SettlementRuleResponse>;
  applySettlementRule(
    workspaceId: string,
    userId: string,
    accountId: string,
    ruleId: string
  ): Promise<HifiBridgeInterfaces.ApplySettlementRuleResponseData>;
  deleteSettlementRule(workspaceId: string, ruleId: string): Promise<HifiBridgeInterfaces.DeleteSettlementRuleResponseData>;
  removeSettlementRule(
    workspaceId: string,
    userId: string,
    accountId: string
  ): Promise<HifiBridgeInterfaces.ApplySettlementRuleResponseData>;
  uploadFile(file: Express.Multer.File): Promise<HifiBridgeInterfaces.FileUploadResult>;
  generateTosLink(data: HifiBridgeInterfaces.ToSLink): Promise<HifiBridgeInterfaces.ToSLinkObject>;
  retrieveTosLinkStatus(signedAgreementId: string): Promise<HifiBridgeInterfaces.ToSLinkRecordStatusObject>;

  // ==================== Graph UNIQUE Methods ====================
  listBanks(): Promise<GraphInterfaces.ListBanksResponseData>;
  createConversion(data: GraphInterfaces.CreateConversionRequestData): Promise<GraphInterfaces.CreateConversionResponseData>;
  fetchConversion(conversionId: string): Promise<GraphInterfaces.FetchConversionResponseData>;

  // ==================== MATCHED Methods (Addresses) ====================
  createAddress(workspaceId: string, data: any): Promise<any>;
  fetchAddress(workspaceId: string, addressId: string): Promise<any>;
  listAddresses(workspaceId: string, filters?: any): Promise<any>;
}
