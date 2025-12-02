import * as UnifiedTypes from '../interfaces/unified';
import HifiBridgeIntegration from '../integrations/hifi-bridge/index';
import GraphIntegration from '../integrations/graph/index';
import * as GraphMappers from './mappers/graph';
import * as HifiBridgeMappers from './mappers/hifi-bridge';
import * as BrailMappers from './mappers/brail';
import BrailIntegration from '../integrations/brail';
import * as IntegrationUserRepo from '../database/repositories/integrations/user';
import * as IntegrationKycRepo from '../database/repositories/integrations/kyc';
import * as DatabaseMappers from './mappers/database';
import {
  IntegrationKycLevel,
  IntegrationKycStatus,
  IntegrationProvider,
  IntegrationAccountStatusDetailed,
  IntegrationCardStatus,
  IntegrationUserType,
  IntegrationTransactionCategory,
  IntegrationTransactionType
} from '../constants/integrations';
import * as HifiBridgeInterfaces from '../interfaces/hifi-bridge';
import * as GraphInterfaces from '../interfaces/graph';
import { Types } from 'mongoose';
import mongoose from 'mongoose';
import * as IntegrationKycDocumentRepo from '../database/repositories/integrations/kyc-document';
import { IntegrationKycAttributes } from '../database/models/integrations/kyc';
import { IntegrationUserAttributes } from '../database/models/integrations/user';
import * as BrailInterfaces from '../interfaces/brail';
import * as UboRepo from '../database/repositories/integrations/beneficial-owner';
import * as IntegrationAccountRepo from '../database/repositories/integrations/account';
import * as IntegrationTransactionRepo from '../database/repositories/integrations/transaction';
import * as IntegrationCardRepo from '../database/repositories/integrations/card';
import * as IntegrationPayoutDestinationRepo from '../database/repositories/integrations/payout-destination';
import {
  IntegrationPayoutDestinationStatus,
  IntegrationPayoutDestinationType,
  IntegrationTransactionStatus,
  IntegrationTransactionMethod
} from '../constants/integrations';
import { map } from 'zod';
import * as IntegrationExchangeRateRepo from '../database/repositories/integrations/exchange-rate';
import { NotImplementedError } from '../errors';
interface IProviderAdapter {
  createUser(
    data: UnifiedTypes.CreateUserInput,
    workspaceId: string
  ): Promise<UnifiedTypes.CreateUserResponse | UnifiedTypes.CreateBusinessResponse>;
  getUser(userId: string, workspaceId: string): Promise<UnifiedTypes.UnifiedUser>;
  listUsers(workspaceId: string, filters?: any): Promise<UnifiedTypes.UnifiedUser[]>;
  updateUser(workspaceId: string, userId: string, data: Partial<UnifiedTypes.UnifiedUser>): Promise<UnifiedTypes.UnifiedUser>;

  //Kyc
  listAllKycStatuses(data: HifiBridgeInterfaces.ListAllKycStatusesRequestData): Promise<HifiBridgeInterfaces.KycStatusObject[]>;
  retrieveKycInfo(userId: string): Promise<HifiBridgeInterfaces.RetrieveKycInfoResponse>;
  retrieveKycStatus(userId: string): Promise<UnifiedTypes.KycStatus>;
  retrieveKycRequirements(userId: string, rails: HifiBridgeInterfaces.RailsEnum): Promise<UnifiedTypes.KycRequirements>;
  updateKyc(
    workspaceId: string,
    userId: string,
    data: HifiBridgeInterfaces.IndividualKycUpdate | HifiBridgeInterfaces.BusinessKycUpdate
  ): Promise<HifiBridgeInterfaces.RetrieveKycInfoResponse>;
  submitKyc(
    userId: string,
    data: HifiBridgeInterfaces.SubmitKycRequest | HifiBridgeInterfaces.BusinessKycUpdate
  ): Promise<HifiBridgeInterfaces.SubmitKycResponse>;

  upgradePersonKyc(
    workspaceId: string,
    userId: string,
    data: GraphInterfaces.UpgradePersonKycRequestData
  ): Promise<UnifiedTypes.UnifiedUser>;

  getSupportedCountries(): Promise<BrailInterfaces.GetSupportedCountriesResponseData>;
  getCountryRequirements(countryCode: string): Promise<BrailInterfaces.GetCountryRequirementsResponseData>;

  //DOCUMENTS & BENEFICIAL OWNERS
  listAllDocuments(entityId: string): Promise<UnifiedTypes.UnifiedDocument[]>;
  retrieveDocument(documentId: string, entityId: string): Promise<UnifiedTypes.UnifiedDocument>;
  createDocument(
    workspaceId: string,
    entityId: string,
    data: UnifiedTypes.CreateDocumentInput
  ): Promise<UnifiedTypes.UnifiedDocument>;
  updateDocument(
    workspaceId: string,
    id: string | Types.ObjectId,
    data: Partial<UnifiedTypes.UnifiedDocument>
  ): Promise<UnifiedTypes.UnifiedDocument>;
  listUbo(workspaceId: string, entityId: string): Promise<UnifiedTypes.UnifiedUbo[]>;
  fetchUbo(workspaceId: string, uboId: string): Promise<UnifiedTypes.UnifiedUbo>;
  createUbo(workspaceId: string, entityId: string, data: UnifiedTypes.UnifiedUbo): Promise<UnifiedTypes.UnifiedUbo>;
  updateUbo(workspaceId: string, uboId: string, data: Partial<UnifiedTypes.UnifiedUbo>): Promise<UnifiedTypes.UnifiedUbo>;
  deleteUbo(workspaceId: string, uboId: string): Promise<void>;
  deleteDocument(workspaceId: string, documentId: string): Promise<void>;

  //ACCOUNTS
  listBankAccounts(
    workspaceId: string,
    data: UnifiedTypes.ListBankAccountsRequestData,
    userId?: string
  ): Promise<UnifiedTypes.UnifiedBankAccount[]>;
  getBankAccount(workspaceId: string, accountId: string): Promise<UnifiedTypes.UnifiedBankAccount>;
  createBankAccount(
    workspaceId: string,
    userId: string,
    data: UnifiedTypes.CreateBankAccountInput
  ): Promise<UnifiedTypes.UnifiedBankAccount>;

  deleteBankAccount(workspaceId: string, accountId: string): Promise<void>;
  updateBankAccount(
    workspaceId: string,
    accountId: string,
    data: Partial<UnifiedTypes.UnifiedBankAccount>
  ): Promise<UnifiedTypes.UnifiedBankAccount>;

  addWhitelistAccount(
    workspaceId: string,
    accountId: string,
    data: UnifiedTypes.AddWhitelistAccountsInput
  ): Promise<UnifiedTypes.WhitelistAccount>;
  listWhitelistAccounts(workspaceId: string, accountId: string): Promise<UnifiedTypes.WhitelistAccount[]>;
  removeWhitelistAccount(workspaceId: string, accountId: string, whitelistAccountId: string): Promise<void>;
  resolveBankAccount(
    data: GraphInterfaces.ResolveBankAccountRequestData
  ): Promise<GraphInterfaces.ResolveBankAccountResponseData>;
  clearWhitelistAccounts(workspaceId: string, accountId: string): Promise<void>;

  // Virtual Accounts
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
  updateVirtualAccount(
    workspaceId: string,
    accountId: string,
    data: Partial<UnifiedTypes.UnifiedVirtualAccount>
  ): Promise<UnifiedTypes.UnifiedVirtualAccount>;
  deactivateVirtualAccount(workspaceId: string, accountId: string): Promise<void>;
  reactivateVirtualAccount(workspaceId: string, accountId: string): Promise<void>;
  //TODO:getAllVirtualAccountTransactions amount: number): Promise<void>;
  getAllVirtualAccountTransactions(
    workspaceId: string,
    data: UnifiedTypes.ListVirtualAccountTransactionsRequestData
  ): Promise<UnifiedTypes.UnifiedVirtualAccountTransaction[]>;

  // Cards
  createCard(workspaceId: string, userId: string, data: UnifiedTypes.CreateCardInput): Promise<UnifiedTypes.UnifiedCard>;
  getCard(workspaceId: string, cardId: string): Promise<UnifiedTypes.UnifiedCard>;
  listCards(workspaceId: string, filter: UnifiedTypes.ListCardsRequestData): Promise<UnifiedTypes.UnifiedCard[]>;
  fundCard(workspaceId: string, data: UnifiedTypes.FundCardInput): Promise<UnifiedTypes.UnifiedTransaction>;
  freezeCard(workspaceId: string, cardId: string): Promise<UnifiedTypes.UnifiedCard>;
  unfreezeCard(workspaceId: string, cardId: string): Promise<UnifiedTypes.UnifiedCard>;
  withdrawFromCard(workspaceId: string, data: UnifiedTypes.WithdrawFromCardInput): Promise<UnifiedTypes.UnifiedTransaction>;
  updateSecureSettings(
    workspaceId: string,
    cardId: string,
    data: UnifiedTypes.UpdateCardSecureSettingsInput
  ): Promise<UnifiedTypes.UnifiedCard>;
  terminateCard(workspaceId: string, cardId: string): Promise<void>;
  registerVirtualCardUser(
    workspaceId: string,
    data: UnifiedTypes.RegisterVirtualCardUserInput
  ): Promise<UnifiedTypes.UnifiedCardUser>;
  listCardUsers(workspaceId: string): Promise<UnifiedTypes.UnifiedCardUser[]>;
  getCardUser(workspaceId: string, cardUserId: string): Promise<UnifiedTypes.UnifiedCardUser>;

  // WALLETS & DEPOSITS
  retrieveWalletBalance(
    workspaceId: string,
    userId: string,
    chain?: string,
    currency?: string
  ): Promise<UnifiedTypes.UnifiedWalletBalance>;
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
  addWallets(workspaceId: string, userId: string, chains: string[]): Promise<UnifiedTypes.UnifiedUser>;
  createExternalWallet(
    workspaceId: string,
    userId: string,
    data: { address: string; chain: string; name: string; referenceId: string }
  ): Promise<UnifiedTypes.UnifiedExternalWallet>;
  listWalletDeposits(
    workspaceId: string,
    userId: string,
    filters: UnifiedTypes.ListWalletDepositsRequestData
  ): Promise<UnifiedTypes.UnifiedWalletDeposit[]>;
  retrieveWalletDeposit(workspaceId: string, userId: string, depositId: string): Promise<UnifiedTypes.UnifiedWalletDeposit>;

  // Graph Wallet Accounts
  listWalletAccounts(
    workspaceId: string,
    filters?: UnifiedTypes.ListWalletAccountsRequestData
  ): Promise<UnifiedTypes.UnifiedWalletAccount[]>;
  fetchWalletAccount(workspaceId: string, accountId: string): Promise<UnifiedTypes.UnifiedWalletAccount>;
  fetchDeposit(workspaceId: string, depositId: string): Promise<UnifiedTypes.UnifiedDeposit>;
  listDeposits(workspaceId: string, filters?: UnifiedTypes.ListDepositsRequestData): Promise<UnifiedTypes.UnifiedDeposit[]>;
  mockDeposit(workspaceId: string, data: UnifiedTypes.MockDepositInput): Promise<string>;

  // Brail Wallets & Collections
  getWallets(workspaceId: string): Promise<any>;
  initializeCollection(workspaceId: string, data: BrailInterfaces.InitializeCollectionRequestData): Promise<any>;

  // Transactions
  getAllTransactions(
    workspaceId: string,
    filters?: UnifiedTypes.ListTransactionsRequestData
  ): Promise<UnifiedTypes.UnifiedTransaction[]>;
  getTransaction(workspaceId: string, transactionId: string): Promise<UnifiedTypes.UnifiedTransaction>;

  // Crypto Transfers (HiFi Bridge specific)
  createCryptoTransfer(
    workspaceId: string,
    data: UnifiedTypes.CreateCryptoTransferInput
  ): Promise<UnifiedTypes.UnifiedTransaction>;
  createBatchCryptoTransfer(
    workspaceId: string,
    data: UnifiedTypes.CreateBatchCryptoTransferInput
  ): Promise<UnifiedTypes.UnifiedTransaction>;

  // Bridging Requests (HiFi Bridge specific)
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

  // Swaps
  listSwaps(workspaceId: string, filters?: UnifiedTypes.ListSwapsRequestData): Promise<UnifiedTypes.UnifiedSwap[]>;
  retrieveSwap(workspaceId: string, swapId: string): Promise<UnifiedTypes.UnifiedSwap>;
  createSwap(workspaceId: string, data: UnifiedTypes.CreateSwapInput): Promise<UnifiedTypes.UnifiedSwap>;
  acceptSwap(workspaceId: string, swapId: string): Promise<UnifiedTypes.UnifiedSwap>;
  initializeSwap(workspaceId: string, data: UnifiedTypes.InitializeSwapInput): Promise<UnifiedTypes.UnifiedSwap>;
  finalizeSwap(workspaceId: string, swapId: string): Promise<UnifiedTypes.UnifiedSwap>;

  addBeneficiary(data: any): Promise<UnifiedTypes.UnifiedBeneficiary>;
  getBeneficiary(beneficiaryId: string): Promise<UnifiedTypes.UnifiedBeneficiary>;
  listBeneficiaries(): Promise<UnifiedTypes.UnifiedBeneficiary[]>;

  // Payout/Offramp methods
  listOfframps(workspaceId: string, filters?: UnifiedTypes.ListPayoutsRequestData): Promise<UnifiedTypes.UnifiedPayout[]>;
  retrieveOfframp(workspaceId: string, transferId: string): Promise<UnifiedTypes.UnifiedPayout>;
  retrieveOfframpRate(data: UnifiedTypes.RetrieveOfframpRateInput): Promise<UnifiedTypes.UnifiedOfframpRate>;
  createOfframp(
    workspaceId: string,
    integrationUserId: string,
    data: UnifiedTypes.CreatePayoutInput
  ): Promise<UnifiedTypes.UnifiedPayout>;
  acceptOfframpQuote(workspaceId: string, transferId: string): Promise<UnifiedTypes.UnifiedPayout>;
  createPayoutDestination(
    workspaceId: string,
    integrationUserId: string,
    data: UnifiedTypes.CreatePayoutDestinationInput
  ): Promise<UnifiedTypes.UnifiedPayoutDestination>;
  fetchPayoutDestination(workspaceId: string, destinationId: string): Promise<UnifiedTypes.UnifiedPayoutDestination>;
  listPayoutDestinations(workspaceId: string, userId?: string): Promise<UnifiedTypes.UnifiedPayoutDestination[]>;
  createPayout(
    workspaceId: string,
    integrationUserId: string,
    data: UnifiedTypes.CreatePayoutInput
  ): Promise<UnifiedTypes.UnifiedPayout>;
  fetchPayout(workspaceId: string, payoutId: string): Promise<UnifiedTypes.UnifiedPayout>;
  listPayouts(workspaceId: string, filters?: UnifiedTypes.ListPayoutsRequestData): Promise<UnifiedTypes.UnifiedPayout[]>;
  finalizePayout(workspaceId: string, transactionId: string): Promise<UnifiedTypes.UnifiedPayout>;
  attachPayoutDocument(payoutId: string, fileBuffer: Buffer, fileName: string, name: string, type: string): Promise<void>;
  listSupportedBanks(country: string, currency: string): Promise<UnifiedTypes.UnifiedSupportedBank[]>;

  // Exchange rate methods
  getAllExchangeRates(workspaceId: string): Promise<UnifiedTypes.UnifiedExchangeRates>;
  getExchangeRateByCurrency(
    workspaceId: string,
    fromCurrency: string,
    toCurrency: string
  ): Promise<UnifiedTypes.UnifiedOfframpRate>;

  addDocument(entityId: string, data: any): Promise<UnifiedTypes.UnifiedDocument>;
  getDocument(documentId: string): Promise<UnifiedTypes.UnifiedDocument>;
  listDocuments(entityId: string): Promise<UnifiedTypes.UnifiedDocument[]>;

  // HiFi Bridge-specific methods (transfer approvals and settlement rules)
  listPendingTransferApprovals(
    workspaceId: string,
    filters?: HifiBridgeInterfaces.ListPendingTransferApprovalsRequestData
  ): Promise<HifiBridgeInterfaces.ListPendingTransferApprovalsResponseData>;
  getTransferApproval(workspaceId: string, approvalId: string): Promise<HifiBridgeInterfaces.GetTransferApprovalResponseData>;
  approveTransfer(
    workspaceId: string,
    approvalId: string,
    data: HifiBridgeInterfaces.ApproveTransferRequestData
  ): Promise<HifiBridgeInterfaces.ApproveTransferResponseData>;
  rejectTransfer(
    workspaceId: string,
    approvalId: string,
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

  // HiFi Bridge UNIQUE methods
  uploadFile(file: File): Promise<HifiBridgeInterfaces.FileUploadResult>;
  generateTosLink(data: HifiBridgeInterfaces.ToSLink): Promise<HifiBridgeInterfaces.ToSLinkObject>;
  retrieveTosLinkStatus(signedAgreementId: string): Promise<HifiBridgeInterfaces.ToSLinkRecordStatusObject>;

  // Graph UNIQUE methods
  listBanks(): Promise<GraphInterfaces.ListBanksResponseData>;
  createConversion(data: GraphInterfaces.CreateConversionRequestData): Promise<GraphInterfaces.CreateConversionResponseData>;
  fetchConversion(conversionId: string): Promise<GraphInterfaces.FetchConversionResponseData>;

  // Address methods (MATCHED across providers)
  createAddress(workspaceId: string, data: any): Promise<any>;
  fetchAddress(workspaceId: string, addressId: string): Promise<any>;
  listAddresses(workspaceId: string, filters?: any): Promise<any>;
}

// HifiBridge Adapter
export class HifiBridgeAdapter implements IProviderAdapter {
  private hifiBridge: HifiBridgeIntegration;

  constructor() {
    this.hifiBridge = new HifiBridgeIntegration();
  }

  async createUser(data: UnifiedTypes.CreateUserInput, workspaceId: string): Promise<UnifiedTypes.CreateUserResponse> {
    if (data.type === 'individual') {
      // Create individual x
      const requestData = HifiBridgeMappers.mapToHifiBridgeIndividualUser(data);
      const response = await this.hifiBridge.HifiBridgeRequests.createUser(requestData);
      const databaseUserData = HifiBridgeMappers.mapHifiBridgeToDatabaseUser(workspaceId, requestData, response);
      const databaseUser = await IntegrationUserRepo.createIntegrationUser(databaseUserData);
      if (!databaseUser) {
        throw new Error('Failed to create individual user in database');
      }
      const unifiedResponse = HifiBridgeMappers.mapHifiBridgeIndividualToUnifiedResponse(response);
      return unifiedResponse;
    } else {
      // Create business user
      const requestData = HifiBridgeMappers.mapToHifiBridgeBusinessUser(data);
      const response = await this.hifiBridge.HifiBridgeRequests.createUser(requestData);
      const databaseUserData = HifiBridgeMappers.mapHifiBridgeToDatabaseUser(workspaceId, requestData, response);
      const databaseUser = await IntegrationUserRepo.createIntegrationUser(databaseUserData);
      if (!databaseUser) {
        throw new Error('Failed to create business user in database');
      }
      const unifiedResponse = HifiBridgeMappers.mapHifiBridgeBusinessToUnifiedResponse(response);
      return unifiedResponse;
    }
  }

  async getUser(userId: string, workspaceId: string): Promise<UnifiedTypes.UnifiedUser> {
    const user = await IntegrationUserRepo.getIntegrationUserByProvider(workspaceId, IntegrationProvider.HifiBridge, userId);
    if (!user) {
      throw new Error(`User ${userId} not found`);
    }
    return DatabaseMappers.mapDatabaseUserToUnified(user);
  }

  async listUsers(workspaceId: string, filters?: any): Promise<UnifiedTypes.UnifiedUser[]> {
    const users = await IntegrationUserRepo.getAllIntegrationUsers(
      {
        workspaceId,
        provider: IntegrationProvider.HifiBridge,
        ...filters
      },
      {
        limit: filters?.limit || 100,
        skip: filters?.skip || 0,
        sort: filters?.sort || { createdAt: -1 }
      }
    );

    return users.map((user) => DatabaseMappers.mapDatabaseUserToUnified(user));
  }

  async updateUser(
    workspaceId: string,
    userId: string,
    data: Partial<UnifiedTypes.UnifiedUser>
  ): Promise<UnifiedTypes.UnifiedUser> {
    const existingUser = await IntegrationUserRepo.getIntegrationUserByProvider(
      workspaceId,
      IntegrationProvider.HifiBridge,
      userId
    );

    if (!existingUser) {
      throw new Error(`User ${userId} not found`);
    }

    const updateData = HifiBridgeMappers.mapToHifiBridgeUserUpdate(data);
    const response = await this.hifiBridge.HifiBridgeRequests.updateUser(userId, updateData);
    const unifiedResponse =
      existingUser.userType === 'individual'
        ? HifiBridgeMappers.mapHifiBridgeIndividualToUnifiedResponse(response)
        : HifiBridgeMappers.mapHifiBridgeBusinessToUnifiedResponse(response);
    const updatePayload = DatabaseMappers.parseUpdatePayload(data, unifiedResponse, existingUser);
    await IntegrationUserRepo.updateIntegrationUser(existingUser._id, updatePayload);
    const updatedUser = await IntegrationUserRepo.getIntegrationUserById(existingUser._id);

    if (!updatedUser) {
      throw new Error(`Failed to retrieve updated user ${userId}`);
    }

    return DatabaseMappers.mapDatabaseUserToUnified(updatedUser);
  }

  //KYC
  async listAllKycStatuses(
    data: HifiBridgeInterfaces.ListAllKycStatusesRequestData
  ): Promise<HifiBridgeInterfaces.KycStatusObject[]> {
    const response = await this.hifiBridge.HifiBridgeRequests.listAllKycStatuses(data);
    return response;
  }
  async retrieveKycInfo(userId: string): Promise<HifiBridgeInterfaces.RetrieveKycInfoResponse> {
    const response = await this.hifiBridge.HifiBridgeRequests.retrieveKycInfo(userId);
    return response;
  }

  async retrieveKycStatus(userId: string): Promise<UnifiedTypes.KycStatus> {
    const response = await this.hifiBridge.HifiBridgeRequests.retrieveKycStatus(userId);
    return response;
  }

  async retrieveKycRequirements(userId: string, rails: HifiBridgeInterfaces.RailsEnum): Promise<UnifiedTypes.KycRequirements> {
    const response = await this.hifiBridge.HifiBridgeRequests.retrieveKycRequirements(userId, rails);
    const unifiedResponse = HifiBridgeMappers.mapHifiBridgeKycRequirementsToUnifiedKycRequirements(response);
    return unifiedResponse;
  }

  async updateKyc(
    workspaceId: string,
    userId: string,
    data: HifiBridgeInterfaces.IndividualKycUpdate | HifiBridgeInterfaces.BusinessKycUpdate
  ): Promise<any> {
    const existingUser = await IntegrationUserRepo.getIntegrationUserById(new Types.ObjectId(userId));

    if (
      !existingUser ||
      existingUser.workspaceId.toString() !== workspaceId ||
      existingUser.provider !== IntegrationProvider.HifiBridge
    ) {
      throw new Error(`User ${userId} not found`);
    }
    const response = await this.hifiBridge.HifiBridgeRequests.updateKyc(existingUser.providerUserId, data);

    if (existingUser) {
      const existingKyc = await IntegrationKycRepo.getIntegrationKycByUserAndProvider(
        existingUser._id,
        IntegrationProvider.HifiBridge
      );

      // Map response to database format, storing extra fields in providerData
      const kycData = HifiBridgeMappers.mapHifiBridgeKycResponseToDatabase(
        response,
        existingUser.workspaceId,
        existingUser._id,
        userId
      );

      if (existingKyc) {
        await IntegrationKycRepo.updateIntegrationKyc(existingKyc._id, kycData);
      } else {
        await IntegrationKycRepo.createIntegrationKyc(kycData);
      }
    }

    return response;
  }

  async submitKyc(userId: string, data: HifiBridgeInterfaces.SubmitKycRequest): Promise<HifiBridgeInterfaces.SubmitKycResponse> {
    const response = await this.hifiBridge.HifiBridgeRequests.submitKyc(userId, data);

    // Store KYC submission in database with provider-specific fields
    const existingUser = await IntegrationUserRepo.getOneIntegrationUser({
      provider: IntegrationProvider.HifiBridge,
      providerUserId: userId
    });

    if (existingUser) {
      const existingKyc = await IntegrationKycRepo.getIntegrationKycByUserAndProvider(
        existingUser._id,
        IntegrationProvider.HifiBridge
      );

      // Map response to database format, storing extra fields in providerData
      const kycData = HifiBridgeMappers.mapHifiBridgeKycResponseToDatabase(
        response,
        existingUser.workspaceId,
        existingUser._id,
        userId
      );

      // Add submission timestamp
      kycData.submittedAt = new Date();

      if (existingKyc) {
        await IntegrationKycRepo.updateIntegrationKyc(existingKyc._id, kycData);
      } else {
        await IntegrationKycRepo.createIntegrationKyc(kycData);
      }
    }

    return response;
  }

  // Withdraw from card (not supported by HifiBridge in this implementation)

  async upgradePersonKyc(
    workspaceId: string,
    userId: string,
    data: GraphInterfaces.UpgradePersonKycRequestData
  ): Promise<UnifiedTypes.UnifiedUser> {
    throw new Error('HifiBridge does not support Upgrade Person Kyc functionality');
  }

  getSupportedCountries(): Promise<BrailInterfaces.GetSupportedCountriesResponseData> {
    throw new Error('HifiBridge does not support Get Supported Countries functionality');
  }
  getCountryRequirements(countryCode: string): Promise<BrailInterfaces.GetCountryRequirementsResponseData> {
    throw new Error('HifiBridge does not support Get Country Requirements functionality');
  }

  ///DOCUMENTS & BENEFICIAL OWNERS
  async listAllDocuments(entityId: string): Promise<UnifiedTypes.UnifiedDocument[]> {
    const existingUser = await IntegrationUserRepo.getIntegrationUserById(new Types.ObjectId(entityId));
    if (!existingUser) {
      throw new Error(`User ${entityId} not found`);
    }

    const userDocuments = await IntegrationKycDocumentRepo.getIntegrationKycDocumentsByUser(existingUser._id);
    if (!userDocuments || userDocuments.length === 0) {
      return [];
    }
    return userDocuments.map((doc) => DatabaseMappers.mapDatabaseDocumentToUnified(doc));
  }

  async retrieveDocument(documentId: string, entityId: string): Promise<UnifiedTypes.UnifiedDocument> {
    const existingUser = await IntegrationUserRepo.getIntegrationUserById(new Types.ObjectId(entityId));
    if (!existingUser) {
      throw new Error(`User ${entityId} not found`);
    }

    const document = await IntegrationKycDocumentRepo.getIntegrationKycDocumentById(new Types.ObjectId(documentId));
    if (!document) {
      throw new Error(`Document ${documentId} not found`);
    }

    return DatabaseMappers.mapDatabaseDocumentToUnified(document);
  }

  async createDocument(
    workspaceId: string,
    entityId: string,
    data: UnifiedTypes.CreateDocumentInput
  ): Promise<UnifiedTypes.UnifiedDocument> {
    const existingUser = await IntegrationUserRepo.getIntegrationUserById(new Types.ObjectId(entityId));
    if (!existingUser || existingUser?.workspaceId.toString() !== workspaceId) {
      throw new Error(`User ${entityId} not found`);
    }
    const requestData = HifiBridgeMappers.mapToHifiBridgeDocument(data);
    const response = await this.hifiBridge.HifiBridgeRequests.addDocuments(existingUser.providerUserId, [requestData]);

    // Save to database
    const databaseDocumentData = HifiBridgeMappers.mapHifiBridgeToDatabaseKycDocument(
      response.data[0],
      existingUser.workspaceId,
      existingUser._id
    );
    const document = await IntegrationKycDocumentRepo.createIntegrationKycDocument(databaseDocumentData);
    if (!document) {
      throw new Error('Failed to create document in database');
    }
    return DatabaseMappers.mapDatabaseDocumentToUnified(document);
  }

  async updateDocument(
    workspaceId: string,
    id: string | Types.ObjectId,
    data: Partial<UnifiedTypes.UnifiedDocument>
  ): Promise<UnifiedTypes.UnifiedDocument> {
    const existingDocument = await IntegrationKycDocumentRepo.getIntegrationKycDocumentById(id);
    if (!existingDocument) {
      throw new Error('Document does not exist');
    }

    const user = await IntegrationUserRepo.getIntegrationUserById(existingDocument.integrationUserId);
    const updateData = HifiBridgeMappers.mapToHifiBridgeDocumentUpdate(data);
    const response = await this.hifiBridge.HifiBridgeRequests.updateDocument(
      user?.providerUserId!,
      existingDocument.providerDocumentId,
      updateData
    );
    const databaseUpdateData = HifiBridgeMappers.mapHifiBridgeToDatabaseKycDocument(
      response,
      new Types.ObjectId(workspaceId),
      existingDocument.integrationUserId
    );

    const updatedDocument = await IntegrationKycDocumentRepo.updateIntegrationKycDocument(id, databaseUpdateData);
    if (!updatedDocument) {
      throw new Error('Failed to update document in database');
    }
    return DatabaseMappers.mapDatabaseDocumentToUnified(updatedDocument);
  }

  async listUbo(workspaceId: string, entityId: string): Promise<UnifiedTypes.UnifiedUbo[]> {
    const existingUser = await IntegrationUserRepo.getIntegrationUserById(new Types.ObjectId(entityId));
    if (!existingUser || existingUser?.workspaceId.toString() !== workspaceId) {
      throw new Error(`User ${entityId} not found`);
    }

    if (existingUser.provider !== IntegrationProvider.HifiBridge) {
      throw new Error(`User ${entityId} is not a HifiBridge user`);
    }

    const response = await UboRepo.getAllIntegrationBeneficialOwners(existingUser._id);

    const unifiedUbos = response.map((ubo) => DatabaseMappers.mapDatabaseUboToUnifiedUbo(ubo));
    return unifiedUbos;
  }

  async fetchUbo(workspaceId: string, uboId: string): Promise<UnifiedTypes.UnifiedUbo> {
    const existingUbo = await UboRepo.getIntegrationBeneficialOwnerById(new Types.ObjectId(uboId));
    if (!existingUbo) {
      throw new Error(`Ubo ${uboId} not found`);
    }

    if (existingUbo.provider !== IntegrationProvider.HifiBridge) {
      throw new Error(`Ubo ${uboId} is not a HifiBridge ubo`);
    }

    return DatabaseMappers.mapDatabaseUboToUnifiedUbo(existingUbo);
  }

  async createUbo(workspaceId: string, entityId: string, data: UnifiedTypes.UnifiedUbo): Promise<UnifiedTypes.UnifiedUbo> {
    const existingUser = await IntegrationUserRepo.getIntegrationUserById(new Types.ObjectId(entityId));
    if (!existingUser || existingUser?.workspaceId.toString() !== workspaceId) {
      throw new Error(`User ${entityId} not found`);
    }

    if (existingUser.provider !== IntegrationProvider.HifiBridge) {
      throw new Error(`User ${entityId} is not a HifiBridge user`);
    }

    const requestData = HifiBridgeMappers.mapToHifiBridgeUbo(data);
    const response = await this.hifiBridge.HifiBridgeRequests.addUbo(existingUser.providerUserId, requestData);

    const databaseUboData = HifiBridgeMappers.mapHifiBridgeToDatabaseUbo(
      response,
      new Types.ObjectId(workspaceId),
      existingUser._id
    );
    const createdUbo = await UboRepo.createIntegrationBeneficialOwner(databaseUboData);
    return DatabaseMappers.mapDatabaseUboToUnifiedUbo(createdUbo);
  }

  async updateUbo(workspaceId: string, uboId: string, data: Partial<UnifiedTypes.UnifiedUbo>): Promise<UnifiedTypes.UnifiedUbo> {
    const existingUbo = await UboRepo.getIntegrationBeneficialOwnerById(new Types.ObjectId(uboId));
    if (!existingUbo || existingUbo.workspaceId.toString() !== workspaceId) {
      throw new Error(`Ubo ${uboId} not found`);
    }

    if (existingUbo.provider !== IntegrationProvider.HifiBridge) {
      throw new Error(`Ubo ${uboId} is not a HifiBridge ubo`);
    }

    const businessUser = await IntegrationUserRepo.getIntegrationUserById(existingUbo.integrationUserId);
    if (!businessUser) {
      throw new Error(`Business user not found for UBO ${uboId}`);
    }

    const requestData = HifiBridgeMappers.mapToHifiBridgeUpdateUbo(data);
    const response = await this.hifiBridge.HifiBridgeRequests.updateUbo(
      businessUser.providerUserId,
      existingUbo.providerUboId,
      requestData as HifiBridgeInterfaces.UboAdd
    );

    const databaseUboData = HifiBridgeMappers.mapHifiBridgeToDatabaseUbo(
      response,
      new Types.ObjectId(workspaceId),
      existingUbo.integrationUserId
    );
    const updatedUbo = await UboRepo.updateIntegrationBeneficialOwner(uboId, databaseUboData);

    if (!updatedUbo) {
      throw new Error(`Failed to update UBO ${uboId}`);
    }

    return DatabaseMappers.mapDatabaseUboToUnifiedUbo(updatedUbo);
  }

  async deleteUbo(workspaceId: string, uboId: string): Promise<void> {
    throw new Error('HifiBridge does not support UBO deletion');
  }

  async deleteDocument(workspaceId: string, documentId: string): Promise<void> {
    throw new Error('HifiBridge does not support document deletion');
  }

  async listBankAccounts(
    workspaceId: string,
    data: UnifiedTypes.ListBankAccountsRequestData,
    userId?: string
  ): Promise<UnifiedTypes.UnifiedBankAccount[]> {
    if (userId) {
      const existingUser = await IntegrationUserRepo.getIntegrationUserById(new Types.ObjectId(userId));
      if (!existingUser || existingUser?.workspaceId.toString() !== workspaceId) {
        throw new Error(`User ${userId} not found`);
      }
    }

    const filter = DatabaseMappers.buildBankAccountFilter(workspaceId, IntegrationProvider.HifiBridge, data, userId);

    const accounts = await IntegrationAccountRepo.getAllIntegrationAccounts(filter, {
      limit: data.per_page || 100,
      skip: data.page ? (data.page - 1) * (data.per_page || 100) : 0,
      sort: { createdAt: -1 }
    });

    return accounts.map((account) => DatabaseMappers.mapDatabaseAccountToUnified(account));
  }

  async getBankAccount(workspaceId: string, accountId: string): Promise<UnifiedTypes.UnifiedBankAccount> {
    const existingAccount = await IntegrationAccountRepo.getIntegrationAccountById(new Types.ObjectId(accountId));
    if (
      !existingAccount ||
      existingAccount.provider !== IntegrationProvider.HifiBridge ||
      existingAccount.workspaceId !== new Types.ObjectId(workspaceId)
    ) {
      throw new Error(`Account ${accountId} not found`);
    }
    return DatabaseMappers.mapDatabaseAccountToUnified(existingAccount);
  }
  async createBankAccount(workspaceId: string, userId: string, data: any): Promise<UnifiedTypes.UnifiedBankAccount> {
    const existingUser = await IntegrationUserRepo.getIntegrationUserById(new Types.ObjectId(userId));
    if (!existingUser || existingUser.workspaceId.toString() !== workspaceId) {
      throw new Error(`User ${userId} not found`);
    }

    const requestData = HifiBridgeMappers.mapToHifiBridgeBankAccount(data);
    const createResponse = await this.hifiBridge.HifiBridgeRequests.createAccount(existingUser.providerUserId, requestData);

    // Fetch the created account to get full details
    const accountDetails = await this.hifiBridge.HifiBridgeRequests.retrieveAccount(
      existingUser.providerUserId,
      createResponse.id
    );

    const databaseAccountData = HifiBridgeMappers.mapHifiBridgeToDatabaseAccount(
      accountDetails,
      existingUser.workspaceId,
      existingUser._id
    );
    const createdAccount = await IntegrationAccountRepo.createIntegrationAccount(databaseAccountData);
    return DatabaseMappers.mapDatabaseAccountToUnified(createdAccount);
  }

  async deleteBankAccount(workspaceId: string, accountId: string): Promise<void> {
    const existingAccount = await IntegrationAccountRepo.getIntegrationAccountById(new Types.ObjectId(accountId));
    if (
      !existingAccount ||
      existingAccount.provider !== IntegrationProvider.HifiBridge ||
      existingAccount.workspaceId.toString() !== workspaceId
    ) {
      throw new Error(`Account ${accountId} not found`);
    }

    const user = await IntegrationUserRepo.getIntegrationUserById(existingAccount.integrationUserId);
    await this.hifiBridge.HifiBridgeRequests.deleteAccount(user?.providerUserId!, existingAccount.providerAccountId);
    await IntegrationAccountRepo.deleteIntegrationAccount(accountId);

    return;
  }
  async updateBankAccount(
    workspaceId: string,
    accountId: string,
    data: Partial<UnifiedTypes.UnifiedBankAccount>
  ): Promise<UnifiedTypes.UnifiedBankAccount> {
    throw new Error('HifiBridge does not support bank account updates');
  }
  addWhitelistAccount(
    workspaceId: string,
    accountId: string,
    data: UnifiedTypes.AddWhitelistAccountsInput
  ): Promise<UnifiedTypes.WhitelistAccount> {
    throw new Error('HifiBridge does not support adding whitelist accounts');
  }

  listWhitelistAccounts(workspaceId: string, accountId: string): Promise<UnifiedTypes.WhitelistAccount[]> {
    throw new Error('HifiBridge does not support whitelist accounts');
  }

  removeWhitelistAccount(workspaceId: string, accountId: string, whitelistAccountId: string): Promise<void> {
    throw new Error('HifiBridge does not support whitelist accounts');
  }

  clearWhitelistAccounts(workspaceId: string, accountId: string): Promise<void> {
    throw new Error('HifiBridge does not support whitelist accounts');
  }

  resolveBankAccount(
    data: GraphInterfaces.ResolveBankAccountRequestData
  ): Promise<GraphInterfaces.ResolveBankAccountResponseData> {
    throw new Error('HifiBridge does not support bank account resolution');
  }

  // Virtual Accounts

  async getAllVirtualAccounts(
    workspaceId: string,
    filters?: UnifiedTypes.ListVirtualAccountsRequestData
  ): Promise<UnifiedTypes.UnifiedVirtualAccount[]> {
    const filter = DatabaseMappers.buildVirtualAccountFilter(workspaceId, IntegrationProvider.HifiBridge, filters);

    const limitValue = filters?.limit || 100;
    const limit = typeof limitValue === 'string' ? parseInt(limitValue, 10) : limitValue;
    const skip = filters?.page ? (filters.page - 1) * limit : 0;

    const accounts = await IntegrationAccountRepo.getAllIntegrationAccounts(filter, {
      limit,
      skip,
      sort: filters?.sort || { createdAt: -1 }
    });

    return accounts.map((account) => DatabaseMappers.mapDatabaseAccountToUnifiedVirtualAccount(account));
  }

  async getVirtualAccount(workspaceId: string, accountId: string): Promise<UnifiedTypes.UnifiedVirtualAccount> {
    const existingAccount = await IntegrationAccountRepo.getIntegrationAccountById(new Types.ObjectId(accountId));
    if (
      !existingAccount ||
      existingAccount.provider !== IntegrationProvider.HifiBridge ||
      existingAccount.workspaceId.toString() !== workspaceId
    ) {
      throw new Error(`Virtual Account ${accountId} not found`);
    }
    return DatabaseMappers.mapDatabaseAccountToUnifiedVirtualAccount(existingAccount);
  }

  async createVirtualAccount(
    workspaceId: string,
    userId: string,
    data: UnifiedTypes.CreateVirtualAccountInput
  ): Promise<UnifiedTypes.UnifiedVirtualAccount> {
    const existingUser = await IntegrationUserRepo.getIntegrationUserById(new Types.ObjectId(userId));
    if (
      !existingUser ||
      existingUser.workspaceId.toString() !== workspaceId ||
      existingUser.provider !== IntegrationProvider.HifiBridge
    ) {
      throw new Error(`User ${userId} not found`);
    }
    const requestData = HifiBridgeMappers.mapToHifiBridgeVirtualAccount(data);
    const createResponse = await this.hifiBridge.HifiBridgeRequests.createVirtualAccount(
      existingUser.providerUserId,
      requestData
    );

    const databaseAccountData = HifiBridgeMappers.mapHifiBridgeVirtualAccountToDatabaseAccount(
      createResponse.accountInfo,
      existingUser.workspaceId,
      existingUser._id
    );
    const createdAccount = await IntegrationAccountRepo.createIntegrationAccount(databaseAccountData);
    return DatabaseMappers.mapDatabaseAccountToUnifiedVirtualAccount(createdAccount);
  }

  async updateVirtualAccount(
    workspaceId: string,
    accountId: string,
    data: Partial<UnifiedTypes.UnifiedVirtualAccount>
  ): Promise<UnifiedTypes.UnifiedVirtualAccount> {
    const existingAccount = await IntegrationAccountRepo.getIntegrationAccountById(new Types.ObjectId(accountId));

    if (
      !existingAccount ||
      existingAccount.workspaceId.toString() !== workspaceId ||
      existingAccount.provider !== IntegrationProvider.HifiBridge
    ) {
      throw new Error(`Virtual Account ${accountId} not found`);
    }
    const user = await IntegrationUserRepo.getIntegrationUserById(existingAccount.integrationUserId);
    const requestData = HifiBridgeMappers.mapToHifiBridgeVirtualAccountUpdate(data);
    const response = await this.hifiBridge.HifiBridgeRequests.updateVirtualAccount(
      user?.providerUserId!,
      existingAccount.providerAccountId,
      requestData
    );

    const databaseAccountData = HifiBridgeMappers.mapHifiBridgeVirtualAccountToDatabaseAccount(
      response.accountInfo,
      existingAccount.workspaceId,
      existingAccount.integrationUserId
    );
    const updatedAccount = await IntegrationAccountRepo.updateIntegrationAccount(accountId, databaseAccountData);
    if (!updatedAccount) {
      throw new Error(`Failed to update Virtual Account ${accountId}`);
    }
    return DatabaseMappers.mapDatabaseAccountToUnifiedVirtualAccount(updatedAccount);
  }

  async deactivateVirtualAccount(workspaceId: string, accountId: string): Promise<void> {
    const existingAccount = await IntegrationAccountRepo.getIntegrationAccountById(new Types.ObjectId(accountId));
    if (
      !existingAccount ||
      existingAccount.workspaceId.toString() !== workspaceId ||
      existingAccount.provider !== IntegrationProvider.HifiBridge
    ) {
      throw new Error(`Virtual Account ${accountId} not found`);
    }
    const user = await IntegrationUserRepo.getIntegrationUserById(existingAccount.integrationUserId);
    const response = await this.hifiBridge.HifiBridgeRequests.deactivateVirtualAccount(
      user?.providerUserId!,
      existingAccount.providerAccountId
    );

    await IntegrationAccountRepo.updateIntegrationAccount(existingAccount._id, {
      status: IntegrationAccountStatusDetailed.Deactivated
    });

    return;
  }

  async reactivateVirtualAccount(workspaceId: string, accountId: string): Promise<void> {
    const existingAccount = await IntegrationAccountRepo.getIntegrationAccountById(new Types.ObjectId(accountId));
    if (
      !existingAccount ||
      existingAccount.workspaceId.toString() !== workspaceId ||
      existingAccount.provider !== IntegrationProvider.HifiBridge
    ) {
      throw new Error(`Virtual Account ${accountId} not found`);
    }
    const user = await IntegrationUserRepo.getIntegrationUserById(existingAccount.integrationUserId);
    const response = await this.hifiBridge.HifiBridgeRequests.reactivateVirtualAccount(
      user?.providerUserId!,
      existingAccount.providerAccountId
    );

    await IntegrationAccountRepo.updateIntegrationAccount(existingAccount._id, {
      status: IntegrationAccountStatusDetailed.Active
    });

    return;
  }

  async getAllVirtualAccountTransactions(
    workspaceId: string,
    data: UnifiedTypes.ListVirtualAccountTransactionsRequestData
  ): Promise<UnifiedTypes.UnifiedVirtualAccountTransaction[]> {
    const filter = DatabaseMappers.buildVirtualAccountTransactionsFilter(workspaceId, IntegrationProvider.HifiBridge, data);

    const options = {
      limit: data.limit || data.per_page || data.take || 100,
      skip: data.skip || ((data.page || 1) - 1) * (data.per_page || data.take || 100),
      sort: data.order === 'asc' ? { createdAt: 1 } : { createdAt: -1 }
    };

    const transactions = await IntegrationTransactionRepo.getAllIntegrationTransactions(filter, options);

    return transactions.map((txn) => DatabaseMappers.mapDatabaseTransactionToUnifiedVirtualAccountTransaction(txn));
  }

  //Cards
  async createCard(workspaceId: string, userId: string, data: UnifiedTypes.CreateCardInput): Promise<UnifiedTypes.UnifiedCard> {
    throw new Error('HifiBridge does not support card issuance');
  }

  fundCard(workspaceId: string, data: UnifiedTypes.FundCardInput): Promise<UnifiedTypes.UnifiedCard> {
    throw new Error('HifiBridge does not support card issuance');
  }
  async getCard(cardId: string): Promise<UnifiedTypes.UnifiedCard> {
    throw new Error('HifiBridge does not support cards');
  }

  async listCards(workspaceId: string, filter: UnifiedTypes.ListCardsRequestData): Promise<UnifiedTypes.UnifiedCard[]> {
    throw new Error('HifiBridge does not support cards');
  }
  async withdrawFromCard(
    workspaceId: string,
    data: UnifiedTypes.WithdrawFromCardInput
  ): Promise<UnifiedTypes.UnifiedTransaction> {
    throw new Error('HifiBridge does not support withdrawFromCard');
  }
  async freezeCard(cardId: string): Promise<UnifiedTypes.UnifiedCard> {
    throw new Error('HifiBridge does not support cards');
  }

  async unfreezeCard(cardId: string): Promise<UnifiedTypes.UnifiedCard> {
    throw new Error('HifiBridge does not support cards');
  }

  updateSecureSettings(
    workspaceId: string,
    cardId: string,
    data: UnifiedTypes.UpdateCardSecureSettingsInput
  ): Promise<UnifiedTypes.UnifiedCard> {
    throw new Error('HifiBridge does not support cards');
  }
  async terminateCard(cardId: string): Promise<void> {
    throw new Error('HifiBridge does not support cards');
  }

  async registerVirtualCardUser(
    workspaceId: string,
    data: UnifiedTypes.RegisterVirtualCardUserInput
  ): Promise<UnifiedTypes.UnifiedCardUser> {
    throw new Error('HifiBridge does not support virtual card users');
  }

  async listCardUsers(workspaceId: string): Promise<UnifiedTypes.UnifiedCardUser[]> {
    throw new Error('HifiBridge does not support virtual card users');
  }

  async getCardUser(workspaceId: string, cardUserId: string): Promise<UnifiedTypes.UnifiedCardUser> {
    throw new Error('HifiBridge does not support virtual card users');
  }

  async retrieveWalletBalance(
    workspaceId: string,
    userId: string,
    chain?: string,
    currency?: string
  ): Promise<UnifiedTypes.UnifiedWalletBalance> {
    const existingUser = await IntegrationUserRepo.getIntegrationUserById(new Types.ObjectId(userId));
    if (
      !existingUser ||
      existingUser.workspaceId.toString() !== workspaceId ||
      existingUser.provider !== IntegrationProvider.HifiBridge
    ) {
      throw new Error(`User ${userId} not found`);
    }

    if (!chain || !currency) {
      throw new Error('Chain and currency parameters are required for HifiBridge');
    }

    const response = await this.hifiBridge.HifiBridgeRequests.retrieveWalletBalance(
      existingUser.providerUserId,
      chain as any,
      currency as any
    );

    return {
      userId: userId,
      chain: chain,
      currency: currency,
      balance: response.balance,
      displayBalance: response.displayBalance,
      tokenInfo: response.tokenInfo
        ? {
            tokenAddress: response.tokenInfo.tokenAddress,
            standard: response.tokenInfo.standard,
            name: response.tokenInfo.name,
            symbol: response.tokenInfo.symbol,
            decimals: response.tokenInfo.decimals
          }
        : undefined,
      provider: 'hifibridge',
      retrievedAt: new Date().toISOString(),
      raw: response
    };
  }

  async listExternalWallets(
    workspaceId: string,
    userId: string,
    filters?: UnifiedTypes.ListExternalWalletsRequestData
  ): Promise<UnifiedTypes.UnifiedExternalWallet[]> {
    const existingUser = await IntegrationUserRepo.getIntegrationUserById(new Types.ObjectId(userId));
    if (
      !existingUser ||
      existingUser.workspaceId.toString() !== workspaceId ||
      existingUser.provider !== IntegrationProvider.HifiBridge
    ) {
      throw new Error(`User ${userId} not found`);
    }

    const requestData: HifiBridgeInterfaces.ListExternalWalletsRequestData = {
      createdBefore: filters?.createdBefore,
      limit: filters?.limit?.toString()
    };

    const response = await this.hifiBridge.HifiBridgeRequests.listExternalWallets(existingUser.providerUserId, requestData);

    return response.externalWallets.map((wallet) => ({
      id: wallet.id,
      userId: userId,
      provider: 'hifibridge' as UnifiedTypes.ProviderTypeString,
      chain: wallet.chain,
      address: wallet.address,
      name: wallet.name,
      referenceId: wallet.referenceId,
      active: wallet.active,
      createdAt: wallet.createdAt,
      updatedAt: wallet.updatedAt,
      raw: wallet
    }));
  }

  async retrieveExternalWallet(
    workspaceId: string,
    userId: string,
    externalWalletId: string
  ): Promise<UnifiedTypes.UnifiedExternalWallet> {
    const existingUser = await IntegrationUserRepo.getIntegrationUserById(new Types.ObjectId(userId));
    if (
      !existingUser ||
      existingUser.workspaceId.toString() !== workspaceId ||
      existingUser.provider !== IntegrationProvider.HifiBridge
    ) {
      throw new Error(`User ${userId} not found`);
    }

    const response = await this.hifiBridge.HifiBridgeRequests.retrieveExternalWallet(
      existingUser.providerUserId,
      externalWalletId
    );

    return {
      id: response.id,
      userId: userId,
      provider: 'hifibridge' as UnifiedTypes.ProviderTypeString,
      chain: response.chain,
      address: response.address,
      name: response.name,
      referenceId: response.referenceId,
      active: response.active,
      createdAt: response.createdAt,
      updatedAt: response.updatedAt,
      raw: response
    };
  }

  async addWallets(workspaceId: string, userId: string, chains: string[]): Promise<UnifiedTypes.UnifiedUser> {
    const existingUser = await IntegrationUserRepo.getIntegrationUserById(new Types.ObjectId(userId));
    if (
      !existingUser ||
      existingUser.workspaceId.toString() !== workspaceId ||
      existingUser.provider !== IntegrationProvider.HifiBridge
    ) {
      throw new Error(`User ${userId} not found`);
    }

    const requestData: HifiBridgeInterfaces.AddWalletsRequestData = {
      chains: chains as any
    };

    const response = await this.hifiBridge.HifiBridgeRequests.addWallets(existingUser.providerUserId, requestData);

    // Update database with new wallet information
    const updateData: Partial<IntegrationUserAttributes> = {
      raw: response
    };

    const updatedUser = await IntegrationUserRepo.updateIntegrationUser(new Types.ObjectId(userId), updateData);
    if (!updatedUser) {
      throw new Error('Failed to update user in database');
    }

    return DatabaseMappers.mapDatabaseUserToUnified(updatedUser);
  }

  async createExternalWallet(
    workspaceId: string,
    userId: string,
    data: { address: string; chain: string; name: string; referenceId: string }
  ): Promise<UnifiedTypes.UnifiedExternalWallet> {
    const existingUser = await IntegrationUserRepo.getIntegrationUserById(new Types.ObjectId(userId));
    if (
      !existingUser ||
      existingUser.workspaceId.toString() !== workspaceId ||
      existingUser.provider !== IntegrationProvider.HifiBridge
    ) {
      throw new Error(`User ${userId} not found`);
    }

    const requestData: HifiBridgeInterfaces.CreateExternalWalletRequestData = {
      address: data.address,
      chain: data.chain as any,
      name: data.name,
      referenceId: data.referenceId
    };

    const response = await this.hifiBridge.HifiBridgeRequests.createExternalWallet(existingUser.providerUserId, requestData);

    return {
      id: response.id,
      userId: userId,
      provider: 'hifibridge' as UnifiedTypes.ProviderTypeString,
      chain: response.chain,
      address: response.address,
      name: response.name,
      referenceId: response.referenceId,
      active: response.active,
      createdAt: response.createdAt,
      updatedAt: response.updatedAt,
      raw: response
    };
  }

  async listWalletDeposits(
    workspaceId: string,
    userId: string,
    filters: UnifiedTypes.ListWalletDepositsRequestData
  ): Promise<UnifiedTypes.UnifiedWalletDeposit[]> {
    const existingUser = await IntegrationUserRepo.getIntegrationUserById(new Types.ObjectId(userId));
    if (
      !existingUser ||
      existingUser.workspaceId.toString() !== workspaceId ||
      existingUser.provider !== IntegrationProvider.HifiBridge
    ) {
      throw new Error(`User ${userId} not found`);
    }

    const requestData: HifiBridgeInterfaces.ListWalletDepositsRequestData = {
      chain: filters.chain as any,
      currency: filters.currency as any,
      status: filters.status as any,
      createdAfter: filters.createdAfter,
      createdBefore: filters.createdBefore,
      limit: filters.limit?.toString(),
      minAmount: filters.minAmount
    };

    const response = await this.hifiBridge.HifiBridgeRequests.listWalletDeposits(existingUser.providerUserId, requestData);

    return response.deposits.map((deposit) => ({
      id: deposit.id,
      userId: userId,
      provider: 'hifibridge' as UnifiedTypes.ProviderTypeString,
      wallet: {
        id: deposit.wallet.id,
        address: deposit.wallet.address,
        chain: deposit.wallet.chain,
        walletType: deposit.wallet.walletType
      },
      transaction: {
        transactionHash: deposit.transaction.transactionHash,
        chain: deposit.transaction.chain,
        currency: deposit.transaction.currency,
        status: deposit.transaction.status,
        sourceAddress: deposit.transaction.sourceAddress,
        destinationAddress: deposit.transaction.destinationAddress,
        contractAddress: deposit.transaction.contractAddress,
        amount: deposit.transaction.amount,
        unitAmount: deposit.transaction.unitAmount
      },
      createdAt: deposit.createdAt,
      updatedAt: deposit.updatedAt,
      raw: deposit
    }));
  }

  async retrieveWalletDeposit(
    workspaceId: string,
    userId: string,
    depositId: string
  ): Promise<UnifiedTypes.UnifiedWalletDeposit> {
    const existingUser = await IntegrationUserRepo.getIntegrationUserById(new Types.ObjectId(userId));
    if (
      !existingUser ||
      existingUser.workspaceId.toString() !== workspaceId ||
      existingUser.provider !== IntegrationProvider.HifiBridge
    ) {
      throw new Error(`User ${userId} not found`);
    }

    const response = await this.hifiBridge.HifiBridgeRequests.retrieveWalletDeposit(existingUser.providerUserId, depositId);

    return {
      id: response.id,
      userId: userId,
      provider: 'hifibridge' as UnifiedTypes.ProviderTypeString,
      wallet: {
        id: response.wallet.id,
        address: response.wallet.address,
        chain: response.wallet.chain,
        walletType: response.wallet.walletType
      },
      transaction: {
        transactionHash: response.transaction.transactionHash,
        chain: response.transaction.chain,
        currency: response.transaction.currency,
        status: response.transaction.status,
        sourceAddress: response.transaction.sourceAddress,
        destinationAddress: response.transaction.destinationAddress,
        contractAddress: response.transaction.contractAddress,
        amount: response.transaction.amount,
        unitAmount: response.transaction.unitAmount
      },
      createdAt: response.createdAt,
      updatedAt: response.updatedAt,
      raw: response
    };
  }

  async listWalletAccounts(
    workspaceId: string,
    filters?: UnifiedTypes.ListWalletAccountsRequestData
  ): Promise<UnifiedTypes.UnifiedWalletAccount[]> {
    throw new Error('HifiBridge does not support Graph wallet accounts');
  }

  async fetchWalletAccount(workspaceId: string, accountId: string): Promise<UnifiedTypes.UnifiedWalletAccount> {
    throw new Error('HifiBridge does not support Graph wallet accounts');
  }

  async fetchDeposit(workspaceId: string, depositId: string): Promise<UnifiedTypes.UnifiedDeposit> {
    throw new Error('HifiBridge does not support Graph deposits');
  }

  async listDeposits(
    workspaceId: string,
    filters?: UnifiedTypes.ListDepositsRequestData
  ): Promise<UnifiedTypes.UnifiedDeposit[]> {
    throw new Error('HifiBridge does not support Graph deposits');
  }

  async mockDeposit(workspaceId: string, data: UnifiedTypes.MockDepositInput): Promise<string> {
    throw new Error('HifiBridge does not support Graph mock deposits');
  }

  async getWallets(workspaceId: string): Promise<any> {
    throw new Error('HifiBridge does not support Brail wallet endpoints');
  }

  async initializeCollection(workspaceId: string, data: BrailInterfaces.InitializeCollectionRequestData): Promise<any> {
    throw new Error('HifiBridge does not support Brail collections');
  }

  async getAllTransactions(
    workspaceId: string,
    filters?: UnifiedTypes.ListTransactionsRequestData
  ): Promise<UnifiedTypes.UnifiedTransaction[]> {
    const workspaceObjectId = new Types.ObjectId(workspaceId);

    // Build database filter
    const dbFilter: any = {
      workspaceId: workspaceObjectId,
      provider: IntegrationProvider.HifiBridge
    };

    // Apply transaction category filter
    if (filters?.transactionCategory && filters.transactionCategory !== 'all') {
      dbFilter.category = filters.transactionCategory;
    }

    // Apply additional filters
    if (filters?.status) dbFilter.status = filters.status;
    if (filters?.currency) dbFilter.currency = filters.currency;
    if (filters?.transactionType) dbFilter.type = filters.transactionType;
    if (filters?.userId) {
      // Find the integration user to filter by
      const integrationUser = await IntegrationUserRepo.getOneIntegrationUser({
        workspaceId: workspaceObjectId,
        provider: IntegrationProvider.HifiBridge,
        providerUserId: filters.userId
      });
      if (integrationUser) {
        dbFilter.userId = integrationUser._id;
      }
    }

    // Apply date filters
    if (filters?.createdAfter || filters?.from) {
      dbFilter.createdAt = { ...dbFilter.createdAt, $gte: new Date(filters.createdAfter || filters.from!) };
    }
    if (filters?.createdBefore || filters?.to) {
      dbFilter.createdAt = { ...dbFilter.createdAt, $lte: new Date(filters.createdBefore || filters.to!) };
    }

    // Fetch from database
    const dbTransactions = await IntegrationTransactionRepo.getAllIntegrationTransactions(dbFilter, {
      limit: filters?.limit || filters?.perPage || 100,
      skip: filters?.skip || ((filters?.page || 1) - 1) * (filters?.perPage || 100)
    });

    // Map to unified format
    return dbTransactions.map((tx) => HifiBridgeMappers.mapDatabaseTransactionToUnified(tx));
  }

  async getTransaction(workspaceId: string, transactionId: string): Promise<UnifiedTypes.UnifiedTransaction> {
    const workspaceObjectId = new Types.ObjectId(workspaceId);

    // Fetch directly from database
    const dbTransaction = await IntegrationTransactionRepo.getIntegrationTransactionByProvider(
      workspaceObjectId,
      IntegrationProvider.HifiBridge,
      transactionId
    );

    if (!dbTransaction) {
      throw new Error(`Transaction ${transactionId} not found`);
    }

    return HifiBridgeMappers.mapDatabaseTransactionToUnified(dbTransaction);
  }

  async createCryptoTransfer(
    workspaceId: string,
    data: UnifiedTypes.CreateCryptoTransferInput
  ): Promise<UnifiedTypes.UnifiedTransaction> {
    const workspaceObjectId = new Types.ObjectId(workspaceId);

    const requestData: HifiBridgeInterfaces.CreateCryptoTransferRequestData = {
      requestId: data.requestId,
      currency: data.currency as HifiBridgeInterfaces.HifiBridgeCurrency,
      amount: data.amount,
      chain: data.chain as HifiBridgeInterfaces.HifiBridgeChain,
      source: data.source,
      destination: data.destination,
      fee: data.fee ? { type: data.fee.type as HifiBridgeInterfaces.HifiBridgeFeeType, value: data.fee.value } : undefined,
      requireApproval: data.requireApproval
    };

    const response = await this.hifiBridge.HifiBridgeRequests.createCryptoTransfer(requestData);
    const unifiedTransaction = HifiBridgeMappers.mapHifiBridgeCryptoTransferToUnified(response);

    // Sync to database
    const providerUserId = response.transferDetails.source.userId;
    const integrationUser = await IntegrationUserRepo.getOneIntegrationUser({
      workspaceId: workspaceObjectId,
      provider: IntegrationProvider.HifiBridge,
      providerUserId
    });

    const dbTransactionPayload = HifiBridgeMappers.mapHifiBridgeCryptoTransferToDatabase(
      response,
      workspaceObjectId,
      integrationUser?._id
    );

    await IntegrationTransactionRepo.createIntegrationTransaction(dbTransactionPayload);

    return unifiedTransaction;
  }

  async createBatchCryptoTransfer(
    workspaceId: string,
    data: UnifiedTypes.CreateBatchCryptoTransferInput
  ): Promise<UnifiedTypes.UnifiedTransaction> {
    const workspaceObjectId = new Types.ObjectId(workspaceId);

    const requestData: HifiBridgeInterfaces.CreateBatchCryptoTransferRequestData = {
      requestId: data.requestId,
      currency: data.currency as 'usdc',
      chain: data.chain as 'POLYGON',
      source: data.source,
      destination: data.destination,
      requireApproval: data.requireApproval
    };

    const response = await this.hifiBridge.HifiBridgeRequests.createBatchCryptoTransfer(requestData);
    const unifiedTransaction = HifiBridgeMappers.mapHifiBridgeBatchCryptoTransferToUnified(response);

    // Sync to database
    const providerUserId = response.transferDetails.source.userId;
    const integrationUser = await IntegrationUserRepo.getOneIntegrationUser({
      workspaceId: workspaceObjectId,
      provider: IntegrationProvider.HifiBridge,
      providerUserId
    });

    const dbTransactionPayload = HifiBridgeMappers.mapHifiBridgeBatchCryptoTransferToDatabase(
      response,
      workspaceObjectId,
      integrationUser?._id
    );

    await IntegrationTransactionRepo.createIntegrationTransaction(dbTransactionPayload);

    return unifiedTransaction;
  }

  // BRIDGING REQUESTS
  async listBridgingRequests(
    workspaceId: string,
    filters?: UnifiedTypes.ListBridgingRequestsRequestData
  ): Promise<UnifiedTypes.UnifiedBridgingRequest[]> {
    const query: any = {
      workspaceId: new Types.ObjectId(workspaceId),
      provider: IntegrationProvider.HifiBridge,
      transactionCategory: IntegrationTransactionCategory.BridgingRequest
    };

    if (filters?.userId) query['providerData.sourceUserId'] = filters.userId;
    if (filters?.status) query.status = filters.status;
    if (filters?.currency) query.currency = filters.currency;
    if (filters?.from || filters?.createdAfter || filters?.to || filters?.createdBefore) {
      query.createdAt = {};
      if (filters.from || filters.createdAfter) query.createdAt.$gte = new Date(filters.from || filters.createdAfter!);
      if (filters.to || filters.createdBefore) query.createdAt.$lte = new Date(filters.to || filters.createdBefore!);
    }

    const page = filters?.page || 1;
    const limit = filters?.limit || filters?.perPage || 20;
    const skip = filters?.skip || (page - 1) * limit;

    const transactions = await IntegrationTransactionRepo.getAllIntegrationTransactions(query, { limit, skip });
    return transactions.map(HifiBridgeMappers.mapDatabaseBridgingRequestToUnified);
  }

  async retrieveBridgingRequest(workspaceId: string, transferId: string): Promise<UnifiedTypes.UnifiedBridgingRequest> {
    const transaction = await IntegrationTransactionRepo.getOneIntegrationTransaction({
      workspaceId: new Types.ObjectId(workspaceId),
      provider: IntegrationProvider.HifiBridge,
      providerTransactionId: transferId,
      transactionCategory: IntegrationTransactionCategory.BridgingRequest
    });

    if (!transaction) {
      throw new Error(`Bridging request ${transferId} not found`);
    }

    return HifiBridgeMappers.mapDatabaseBridgingRequestToUnified(transaction);
  }

  async createBridgingRequest(
    workspaceId: string,
    data: UnifiedTypes.CreateBridgingRequestInput
  ): Promise<UnifiedTypes.UnifiedBridgingRequest> {
    const hifiData: HifiBridgeInterfaces.CreateBridgingRequestRequestData = {
      requestId: data.requestId,
      amount: data.amount,
      source: {
        userId: data.source.userId,
        chain: data.source.chain,
        currency: data.source.currency
      },
      destination: {
        userId: data.destination.userId,
        walletAddress: data.destination.walletAddress,
        chain: data.destination.chain,
        currency: data.destination.currency
      }
    };

    const response = await this.hifiBridge.HifiBridgeRequests.createBridgingRequest(hifiData);
    const unifiedResponse = HifiBridgeMappers.mapHifiBridgeBridgingRequestToUnified(response);
    const databaseData = HifiBridgeMappers.mapHifiBridgeBridgingRequestToDatabase(response, new Types.ObjectId(workspaceId));

    await IntegrationTransactionRepo.createIntegrationTransaction(databaseData as any);
    return unifiedResponse;
  }

  async acceptBridgingRequest(workspaceId: string, transferId: string): Promise<UnifiedTypes.UnifiedBridgingRequest> {
    const response = await this.hifiBridge.HifiBridgeRequests.acceptBridgingRequest(transferId);
    const unifiedResponse = HifiBridgeMappers.mapHifiBridgeBridgingRequestToUnified(response);
    const databaseData = HifiBridgeMappers.mapHifiBridgeBridgingRequestToDatabase(response, new Types.ObjectId(workspaceId));

    const existingTransaction = await IntegrationTransactionRepo.getOneIntegrationTransaction({
      providerTransactionId: transferId,
      workspaceId: new Types.ObjectId(workspaceId)
    });

    if (existingTransaction) {
      await IntegrationTransactionRepo.updateIntegrationTransaction(existingTransaction._id, databaseData);
    }

    return unifiedResponse;
  }

  // SWAPS
  async listSwaps(workspaceId: string, filters?: UnifiedTypes.ListSwapsRequestData): Promise<UnifiedTypes.UnifiedSwap[]> {
    const query: any = {
      workspaceId: new Types.ObjectId(workspaceId),
      provider: IntegrationProvider.HifiBridge,
      transactionCategory: IntegrationTransactionCategory.Swap
    };

    if (filters?.userId) query['providerData.sourceUserId'] = filters.userId;
    if (filters?.status) query.status = filters.status;
    if (filters?.sourceCurrency) query.sourceCurrency = filters.sourceCurrency;
    if (filters?.targetCurrency) query.destinationCurrency = filters.targetCurrency;
    if (filters?.from || filters?.createdAfter || filters?.to || filters?.createdBefore) {
      query.createdAt = {};
      if (filters.from || filters.createdAfter) query.createdAt.$gte = new Date(filters.from || filters.createdAfter!);
      if (filters.to || filters.createdBefore) query.createdAt.$lte = new Date(filters.to || filters.createdBefore!);
    }

    const page = filters?.page || 1;
    const limit = filters?.limit || filters?.perPage || 20;
    const skip = filters?.skip || (page - 1) * limit;

    const transactions = await IntegrationTransactionRepo.getAllIntegrationTransactions(query, { limit, skip });
    return transactions.map(HifiBridgeMappers.mapDatabaseSwapToUnified);
  }

  async retrieveSwap(workspaceId: string, swapId: string): Promise<UnifiedTypes.UnifiedSwap> {
    const transaction = await IntegrationTransactionRepo.getOneIntegrationTransaction({
      workspaceId: new Types.ObjectId(workspaceId),
      provider: IntegrationProvider.HifiBridge,
      providerTransactionId: swapId,
      transactionCategory: IntegrationTransactionCategory.Swap
    });

    if (!transaction) {
      throw new Error(`Swap ${swapId} not found`);
    }

    return HifiBridgeMappers.mapDatabaseSwapToUnified(transaction);
  }

  async createSwap(workspaceId: string, data: UnifiedTypes.CreateSwapInput): Promise<UnifiedTypes.UnifiedSwap> {
    const hifiData: HifiBridgeInterfaces.CreateSwapRequestData = {
      requestId: data.requestId,
      source: {
        userId: data.source.userId,
        currency: data.source.currency,
        amount: data.source.amount?.toString(),
        chain: data.source.chain
      },
      destination: {
        userId: data.destination.userId,
        currency: data.destination.currency,
        chain: data.destination.chain,
        walletAddress: data.destination.walletAddress,
        externalWalletId: data.destination.externalWalletId
      }
    };

    const response = await this.hifiBridge.HifiBridgeRequests.createSwap(hifiData);
    const unifiedResponse = HifiBridgeMappers.mapHifiBridgeSwapToUnified(response);
    const databaseData = HifiBridgeMappers.mapHifiBridgeSwapToDatabase(response, new Types.ObjectId(workspaceId));

    await IntegrationTransactionRepo.createIntegrationTransaction(databaseData as any);
    return unifiedResponse;
  }

  async acceptSwap(workspaceId: string, swapId: string): Promise<UnifiedTypes.UnifiedSwap> {
    const response = await this.hifiBridge.HifiBridgeRequests.acceptSwap(swapId);
    const unifiedResponse = HifiBridgeMappers.mapHifiBridgeSwapToUnified(response);
    const databaseData = HifiBridgeMappers.mapHifiBridgeSwapToDatabase(response, new Types.ObjectId(workspaceId));

    const existingTransaction = await IntegrationTransactionRepo.getOneIntegrationTransaction({
      providerTransactionId: swapId,
      workspaceId: new Types.ObjectId(workspaceId)
    });

    if (existingTransaction) {
      await IntegrationTransactionRepo.updateIntegrationTransaction(existingTransaction._id, databaseData);
    }

    return unifiedResponse;
  }

  async initializeSwap(workspaceId: string, data: UnifiedTypes.InitializeSwapInput): Promise<UnifiedTypes.UnifiedSwap> {
    throw new Error('Method not yet implemented');
  }

  async finalizeSwap(workspaceId: string, swapId: string): Promise<UnifiedTypes.UnifiedSwap> {
    throw new Error('Method not yet implemented');
  }

  // ==================== PAYOUT / OFFRAMP METHODS ====================

  async listOfframps(workspaceId: string, filters?: UnifiedTypes.ListPayoutsRequestData): Promise<UnifiedTypes.UnifiedPayout[]> {
    const requestData: HifiBridgeInterfaces.ListOfframpsRequestData = {
      userId: filters?.userId,
      limit: filters?.limit?.toString() || filters?.perPage?.toString(),
      createdBefore: filters?.createdBefore || filters?.to,
      createdAfter: filters?.createdAfter || filters?.from
    };

    const response = await this.hifiBridge.HifiBridgeRequests.listOfframps(requestData);
    return response.records.map(HifiBridgeMappers.mapHifiBridgeOfframpToUnified);
  }

  async retrieveOfframp(workspaceId: string, transferId: string): Promise<UnifiedTypes.UnifiedPayout> {
    const response = await this.hifiBridge.HifiBridgeRequests.retrieveOfframp(transferId);
    return HifiBridgeMappers.mapHifiBridgeOfframpToUnified(response);
  }

  async retrieveOfframpRate(data: UnifiedTypes.RetrieveOfframpRateInput): Promise<UnifiedTypes.UnifiedOfframpRate> {
    const requestData: HifiBridgeInterfaces.RetrieveOfframpRateRequestData = {
      fromCurrency: data.fromCurrency as any,
      toCurrency: data.toCurrency as any
    };

    const response = await this.hifiBridge.HifiBridgeRequests.retrieveOfframpRate(requestData);
    return HifiBridgeMappers.mapHifiBridgeOfframpRateToUnified(response);
  }

  async createOfframp(
    workspaceId: string,
    integrationUserId: string,
    data: UnifiedTypes.CreatePayoutInput
  ): Promise<UnifiedTypes.UnifiedPayout> {
    const hifiData = HifiBridgeMappers.mapToHifiBridgeOfframp(data);
    const response = await this.hifiBridge.HifiBridgeRequests.createOfframp(hifiData);
    const unifiedResponse = HifiBridgeMappers.mapHifiBridgeOfframpToUnified(response);

    // Save to database
    const databaseData = HifiBridgeMappers.mapHifiBridgeOfframpToDatabaseTransaction(
      response,
      new Types.ObjectId(workspaceId),
      new Types.ObjectId(integrationUserId)
    );
    await IntegrationTransactionRepo.createIntegrationTransaction(databaseData as any);

    return unifiedResponse;
  }

  async acceptOfframpQuote(workspaceId: string, transferId: string): Promise<UnifiedTypes.UnifiedPayout> {
    const response = await this.hifiBridge.HifiBridgeRequests.acceptOfframpQuote(transferId);
    const unifiedResponse = HifiBridgeMappers.mapHifiBridgeOfframpToUnified(response);

    // Update database
    const existingTransaction = await IntegrationTransactionRepo.getOneIntegrationTransaction({
      providerTransactionId: transferId,
      workspaceId: new Types.ObjectId(workspaceId)
    });

    if (existingTransaction && existingTransaction.integrationUserId) {
      const databaseData = HifiBridgeMappers.mapHifiBridgeOfframpToDatabaseTransaction(
        response,
        new Types.ObjectId(workspaceId),
        existingTransaction.integrationUserId
      );
      await IntegrationTransactionRepo.updateIntegrationTransaction(existingTransaction._id, databaseData);
    }

    return unifiedResponse;
  }

  // Payout destination methods (not available in HiFi Bridge - uses accounts)
  async createPayoutDestination(
    workspaceId: string,
    integrationUserId: string,
    data: UnifiedTypes.CreatePayoutDestinationInput
  ): Promise<UnifiedTypes.UnifiedPayoutDestination> {
    throw new Error('HiFi Bridge uses bank accounts directly, not separate payout destinations');
  }

  async listPayoutDestinations(workspaceId: string, userId?: string): Promise<UnifiedTypes.UnifiedPayoutDestination[]> {
    throw new Error('HiFi Bridge uses bank accounts directly, not separate payout destinations');
  }

  async fetchPayoutDestination(workspaceId: string, destinationId: string): Promise<UnifiedTypes.UnifiedPayoutDestination> {
    throw new Error('HiFi Bridge uses bank accounts directly, not separate payout destinations');
  }

  async createPayout(
    workspaceId: string,
    integrationUserId: string,
    data: UnifiedTypes.CreatePayoutInput
  ): Promise<UnifiedTypes.UnifiedPayout> {
    // For HiFi Bridge, createPayout is the same as createOfframp
    return this.createOfframp(workspaceId, integrationUserId, data);
  }

  async fetchPayout(workspaceId: string, payoutId: string): Promise<UnifiedTypes.UnifiedPayout> {
    return this.retrieveOfframp(workspaceId, payoutId);
  }

  async listPayouts(workspaceId: string, filters?: UnifiedTypes.ListPayoutsRequestData): Promise<UnifiedTypes.UnifiedPayout[]> {
    return this.listOfframps(workspaceId, filters);
  }

  async addBeneficiary(data: any): Promise<UnifiedTypes.UnifiedBeneficiary> {
    return {
      id: 'ben_' + Date.now(),
      provider: IntegrationProvider.HifiBridge,
      name: data.name,
      accountNumber: data.accountNumber,
      country: data.country,
      currency: data.currency,
      status: 'active',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
  }

  async getBeneficiary(beneficiaryId: string): Promise<UnifiedTypes.UnifiedBeneficiary> {
    return { id: beneficiaryId } as UnifiedTypes.UnifiedBeneficiary;
  }

  async listBeneficiaries(): Promise<UnifiedTypes.UnifiedBeneficiary[]> {
    return [];
  }

  async addDocument(entityId: string, data: any): Promise<UnifiedTypes.UnifiedDocument> {
    return {
      id: 'doc_' + Date.now(),
      entityId,
      type: data.type,
      url: data.url,
      status: UnifiedTypes.DocumentStatus.Pending,
      createdAt: new Date().toISOString()
    };
  }

  async getDocument(documentId: string): Promise<UnifiedTypes.UnifiedDocument> {
    return { id: documentId } as UnifiedTypes.UnifiedDocument;
  }

  async listDocuments(entityId: string): Promise<UnifiedTypes.UnifiedDocument[]> {
    return [];
  }

  async finalizePayout(workspaceId: string, transactionId: string): Promise<UnifiedTypes.UnifiedPayout> {
    throw new Error('HiFi Bridge does not support finalizePayout');
  }

  async attachPayoutDocument(payoutId: string, fileBuffer: Buffer, fileName: string, name: string, type: string): Promise<void> {
    throw new Error('HiFi Bridge does not support attachPayoutDocument');
  }

  async getAllExchangeRates(workspaceId: string): Promise<UnifiedTypes.UnifiedExchangeRates> {
    // HiFi Bridge provides retrieveOfframpRate for specific currency pairs
    // For getAllExchangeRates, we could call retrieveOfframpRate for common pairs
    // or throw NotImplementedError since it's not a direct mapping
    throw new Error('HiFi Bridge does not support getAllExchangeRates - use getExchangeRateByCurrency for specific pairs');
  }

  async getExchangeRateByCurrency(
    workspaceId: string,
    fromCurrency: string,
    toCurrency: string
  ): Promise<UnifiedTypes.UnifiedOfframpRate> {
    const response = await this.hifiBridge.HifiBridgeRequests.retrieveOfframpRate({
      fromCurrency: fromCurrency as 'usdc',
      toCurrency: toCurrency as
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
        | 'hkd'
    });

    // Save to database for unified querying
    const databaseData = HifiBridgeMappers.mapHifiOfframpRateToDatabase(response, new Types.ObjectId(workspaceId));
    await IntegrationExchangeRateRepo.createIntegrationExchangeRate(databaseData);

    return HifiBridgeMappers.mapHifiBridgeOfframpRateToUnified(response);
  }

  async listSupportedBanks(country: string, currency: string): Promise<UnifiedTypes.UnifiedSupportedBank[]> {
    throw new Error('HiFi Bridge does not support listSupportedBanks');
  }

  // ==================== HiFi Bridge Specific Methods ====================

  async listPendingTransferApprovals(
    workspaceId: string,
    filters?: HifiBridgeInterfaces.ListPendingTransferApprovalsRequestData
  ): Promise<HifiBridgeInterfaces.ListPendingTransferApprovalsResponseData> {
    return await this.hifiBridge.HifiBridgeRequests.listPendingTransferApprovals(filters);
  }

  async getTransferApproval(
    workspaceId: string,
    transferId: string
  ): Promise<HifiBridgeInterfaces.GetTransferApprovalResponseData> {
    return await this.hifiBridge.HifiBridgeRequests.getTransferApproval(transferId);
  }

  async approveTransfer(
    workspaceId: string,
    transferId: string,
    data: HifiBridgeInterfaces.ApproveTransferRequestData
  ): Promise<HifiBridgeInterfaces.ApproveTransferResponseData> {
    return await this.hifiBridge.HifiBridgeRequests.approveTransfer(transferId, data);
  }

  async rejectTransfer(
    workspaceId: string,
    transferId: string,
    data: HifiBridgeInterfaces.RejectTransferRequestData
  ): Promise<HifiBridgeInterfaces.RejectTransferResponseData> {
    return await this.hifiBridge.HifiBridgeRequests.rejectTransfer(transferId, data);
  }

  async listSettlementRules(
    workspaceId: string,
    filters?: HifiBridgeInterfaces.ListSettlementRulesRequestData
  ): Promise<HifiBridgeInterfaces.ListSettlementRulesResponseData> {
    return await this.hifiBridge.HifiBridgeRequests.listSettlementRules(filters);
  }

  async retrieveSettlementRule(workspaceId: string, ruleId: string): Promise<HifiBridgeInterfaces.SettlementRuleResponse> {
    return await this.hifiBridge.HifiBridgeRequests.retrieveSettlementRule(ruleId);
  }

  async createSettlementRule(
    workspaceId: string,
    data: HifiBridgeInterfaces.CreateSettlementRuleRequestData
  ): Promise<HifiBridgeInterfaces.SettlementRuleResponse> {
    return await this.hifiBridge.HifiBridgeRequests.createSettlementRule(data);
  }

  async updateSettlementRule(
    workspaceId: string,
    ruleId: string,
    data: HifiBridgeInterfaces.UpdateSettlementRuleRequestData
  ): Promise<HifiBridgeInterfaces.SettlementRuleResponse> {
    return await this.hifiBridge.HifiBridgeRequests.updateSettlementRule(ruleId, data);
  }

  async applySettlementRule(
    workspaceId: string,
    userId: string,
    accountId: string,
    ruleId: string
  ): Promise<HifiBridgeInterfaces.ApplySettlementRuleResponseData> {
    return await this.hifiBridge.HifiBridgeRequests.applySettlementRule(userId, accountId, ruleId);
  }

  async deleteSettlementRule(
    workspaceId: string,
    ruleId: string
  ): Promise<HifiBridgeInterfaces.DeleteSettlementRuleResponseData> {
    return await this.hifiBridge.HifiBridgeRequests.deleteSettlementRule(ruleId);
  }

  async removeSettlementRule(
    workspaceId: string,
    userId: string,
    accountId: string
  ): Promise<HifiBridgeInterfaces.ApplySettlementRuleResponseData> {
    return await this.hifiBridge.HifiBridgeRequests.removeSettlementRule(userId, accountId);
  }

  // ==================== HiFi Bridge UNIQUE Methods ====================

  async uploadFile(file: File): Promise<HifiBridgeInterfaces.FileUploadResult> {
    return await this.hifiBridge.HifiBridgeRequests.uploadFile(file);
  }

  async generateTosLink(data: HifiBridgeInterfaces.ToSLink): Promise<HifiBridgeInterfaces.ToSLinkObject> {
    return await this.hifiBridge.HifiBridgeRequests.generateTosLink(data);
  }

  async retrieveTosLinkStatus(signedAgreementId: string): Promise<HifiBridgeInterfaces.ToSLinkRecordStatusObject> {
    return await this.hifiBridge.HifiBridgeRequests.retrieveTosLinkStatus(signedAgreementId);
  }

  // ==================== Graph UNIQUE Methods ====================

  async listBanks(): Promise<GraphInterfaces.ListBanksResponseData> {
    throw new NotImplementedError('HiFi Bridge does not support bank listing functionality');
  }

  async createConversion(
    data: GraphInterfaces.CreateConversionRequestData
  ): Promise<GraphInterfaces.CreateConversionResponseData> {
    throw new NotImplementedError('HiFi Bridge does not support currency conversion functionality');
  }

  async fetchConversion(conversionId: string): Promise<GraphInterfaces.FetchConversionResponseData> {
    throw new NotImplementedError('HiFi Bridge does not support currency conversion functionality');
  }

  // ==================== Address Methods ====================

  async createAddress(workspaceId: string, data: any): Promise<any> {
    throw new NotImplementedError('HiFi Bridge does not support address creation functionality');
  }

  async fetchAddress(workspaceId: string, addressId: string): Promise<any> {
    throw new NotImplementedError('HiFi Bridge does not support address retrieval functionality');
  }

  async listAddresses(workspaceId: string, filters?: any): Promise<any> {
    throw new NotImplementedError('HiFi Bridge does not support address listing functionality');
  }
}

export class GraphAdapter implements IProviderAdapter {
  private graph: GraphIntegration;

  constructor() {
    this.graph = new GraphIntegration();
  }

  async createUser(
    data: UnifiedTypes.CreateUserInput,
    workspaceId: string
  ): Promise<UnifiedTypes.CreateUserResponse | UnifiedTypes.CreateBusinessResponse> {
    if (data.type === 'individual') {
      const requestData = GraphMappers.mapToGraphIndividualUser(data);
      const response = await this.graph.GraphRequests.createPerson(requestData);
      const databaseUserData = GraphMappers.mapGraphToDatabaseUserAndKyc(requestData, response, new Types.ObjectId(workspaceId));
      const session = await mongoose.startSession();
      session.startTransaction();

      try {
        const createdUser = await IntegrationUserRepo.createIntegrationUser(databaseUserData.user, session);

        if (databaseUserData.kyc) {
          const kycDataWithUserId = {
            ...databaseUserData.kyc,
            userId: createdUser._id,
            workspaceId: createdUser.workspaceId
          };
          await IntegrationKycRepo.createIntegrationKyc(kycDataWithUserId, session);
        }

        await session.commitTransaction();
        return GraphMappers.mapGraphIndividualToUnifiedResponse(response);
      } catch (error) {
        await session.abortTransaction();
        throw new Error('Failed to create individual user in database');
      } finally {
        session.endSession();
      }
    } else {
      const requestData = GraphMappers.mapToGraphBusinessUser(data);
      const response = await this.graph.GraphRequests.createBusiness(requestData);
      const databaseUserData = GraphMappers.mapGraphBusinessToDatabaseUserAndKyc(
        requestData,
        response,
        new Types.ObjectId(workspaceId)
      );
      const session = await mongoose.startSession();
      session.startTransaction();
      try {
        const createdUser = await IntegrationUserRepo.createIntegrationUser(databaseUserData.user, session);

        if (databaseUserData.kyc) {
          const kycDataWithUserId = {
            ...databaseUserData.kyc,
            userId: createdUser._id,
            workspaceId: createdUser.workspaceId
          };
          await IntegrationKycRepo.createIntegrationKyc(kycDataWithUserId, session);
        }

        if (databaseUserData.kycDocuments && databaseUserData.kycDocuments.length > 0) {
          for (const doc of databaseUserData.kycDocuments) {
            const kycDocumentDataWithUserId = {
              ...doc,
              userId: createdUser._id,
              workspaceId: createdUser.workspaceId
            };
            await IntegrationKycDocumentRepo.createIntegrationKycDocument(kycDocumentDataWithUserId, session);
          }
        }

        await session.commitTransaction();
        return GraphMappers.mapGraphBusinessToUnifiedResponse(response);
      } catch (error) {
        await session.abortTransaction();
        throw new Error('Failed to create business user in database');
      } finally {
        session.endSession();
      }
    }
  }

  async getUser(userId: string, workspaceId: string): Promise<UnifiedTypes.UnifiedUser> {
    const user = await IntegrationUserRepo.getIntegrationUserByProvider(workspaceId, IntegrationProvider.Graph, userId);

    if (!user) {
      throw new Error(`User ${userId} not found`);
    }

    return DatabaseMappers.mapDatabaseUserToUnified(user);
  }

  async listUsers(workspaceId: string, filters?: any): Promise<UnifiedTypes.UnifiedUser[]> {
    const users = await IntegrationUserRepo.getAllIntegrationUsers(
      {
        workspaceId,
        provider: IntegrationProvider.Graph,
        ...filters
      },
      {
        limit: filters?.limit || 100,
        skip: filters?.skip || 0,
        sort: filters?.sort || { createdAt: -1 }
      }
    );

    return users.map((user) => DatabaseMappers.mapDatabaseUserToUnified(user));
  }

  async updateUser(
    workspaceId: string,
    userId: string,
    data: Partial<UnifiedTypes.UnifiedUser>
  ): Promise<UnifiedTypes.UnifiedUser> {
    const existingUser = await IntegrationUserRepo.getIntegrationUserByProvider(workspaceId, IntegrationProvider.Graph, userId);

    if (!existingUser) {
      throw new Error(`User ${userId} not found`);
    }

    if (existingUser.userType === 'business') {
      throw new Error('Graph does not provide Business user updates');
    }

    const updateData = GraphMappers.mapToGraphUserUpdate(data);
    const response = await this.graph.GraphRequests.updatePerson(userId, updateData, 'live');
    const unifiedResponse = GraphMappers.mapGraphUpdateIndividualToUnifiedResponse(response);

    const updatePayload = DatabaseMappers.parseUpdatePayload(data, unifiedResponse, existingUser);
    await IntegrationUserRepo.updateIntegrationUser(existingUser._id, updatePayload);

    // Update or create KYC record if KYC data is present in response
    const kycData = GraphMappers.extractGraphKycData(response, existingUser.workspaceId, existingUser._id);

    if (kycData) {
      const existingKyc = await IntegrationKycRepo.getIntegrationKycByUserAndProvider(
        existingUser._id,
        IntegrationProvider.Graph
      );

      if (existingKyc) {
        await IntegrationKycRepo.updateIntegrationKyc(existingKyc._id, {
          kycStatus: kycData.kycStatus,
          kycLevel: kycData.kycLevel,
          lastUpdated: kycData.lastUpdated,
          raw: kycData.raw
        });
      } else {
        await IntegrationKycRepo.createIntegrationKyc(kycData);
      }
    }

    const updatedUser = await IntegrationUserRepo.getIntegrationUserById(existingUser._id);

    if (!updatedUser) {
      throw new Error(`Failed to retrieve updated user ${userId}`);
    }

    return DatabaseMappers.mapDatabaseUserToUnified(updatedUser);
  }

  listAllKycStatuses(data: HifiBridgeInterfaces.ListAllKycStatusesRequestData): Promise<HifiBridgeInterfaces.KycStatusObject[]> {
    throw new Error('Graph does not provide list all KycStatus functionality');
  }
  retrieveKycInfo(userId: string): Promise<HifiBridgeInterfaces.RetrieveKycInfoResponse> {
    throw new Error('Graph does not provide Retrieve KycInfo functionality');
  }

  retrieveKycStatus(userId: string): Promise<UnifiedTypes.KycStatus> {
    throw new Error('Graph does not provide Retrieve KycStatus functionality');
  }

  async retrieveKycRequirements(userId: string, rails: HifiBridgeInterfaces.RailsEnum): Promise<UnifiedTypes.KycRequirements> {
    throw new Error('Graph does not provide Retrieve KycRequirements functionality');
  }

  generateKycLink(
    userId: HifiBridgeInterfaces.KycLinkForUserCreation | HifiBridgeInterfaces.KycLinkForUnlockingRails
  ): Promise<string> {
    throw new Error('Graph does not provide Generate KycLink functionality');
  }

  updateKyc(
    workspaceId: string,
    userId: string,
    data: HifiBridgeInterfaces.IndividualKycUpdate | HifiBridgeInterfaces.BusinessKycUpdate
  ): Promise<HifiBridgeInterfaces.RetrieveKycInfoResponse> {
    throw new Error('Graph does not provide Update Kyc functionality');
  }
  submitKyc(userId: string, data: HifiBridgeInterfaces.SubmitKycRequest): Promise<HifiBridgeInterfaces.SubmitKycResponse> {
    throw new Error('Graph does not provide Submit Kyc functionality');
  }

  async upgradePersonKyc(
    workspaceId: string,
    userId: string,
    data: GraphInterfaces.UpgradePersonKycRequestData
  ): Promise<UnifiedTypes.UnifiedUser> {
    const existingUser = await IntegrationUserRepo.getIntegrationUserByProvider(workspaceId, IntegrationProvider.Graph, userId);

    if (!existingUser) {
      throw new Error(`User ${userId} not found`);
    }

    const response = await this.graph.GraphRequests.upgradePersonKyc(userId, data, 'live');

    const existingKyc = await IntegrationKycRepo.getIntegrationKycByUserAndProvider(existingUser._id, IntegrationProvider.Graph);
    let kyc: IntegrationKycAttributes | null;
    if (existingKyc) {
      const updatedKyc = await IntegrationKycRepo.updateIntegrationKyc(existingKyc._id, {
        idType: response.data.id_type,
        idCountry: response.data.id_country,
        idNumber: response.data.id_number,
        idUpload: response.data.id_upload,
        idUploadType: response.data.id_upload_type,
        bankIdNumber: response.data.bank_id_number,
        bankIdType: response.data.bank_id_type,
        kycStatus: response.data.kyc_status as IntegrationKycStatus,
        kycLevel: response.data.kyc_level as IntegrationKycLevel,
        lastUpdated: new Date(),
        raw: response.data
      });
      kyc = updatedKyc;
    } else {
      const createdKyc = await IntegrationKycRepo.createIntegrationKyc({
        workspaceId: existingUser.workspaceId,
        userId: existingUser._id,
        provider: IntegrationProvider.Graph,
        providerUserId: userId,
        idType: response.data.id_type,
        idCountry: response.data.id_country,
        idNumber: response.data.id_number,
        idUpload: response.data.id_upload,
        idUploadType: response.data.id_upload_type,
        bankIdNumber: response.data.bank_id_number,
        bankIdType: response.data.bank_id_type,
        kycStatus: response.data.kyc_status as IntegrationKycStatus,
        kycLevel: response.data.kyc_level as IntegrationKycLevel,
        lastUpdated: new Date(),
        raw: response.data
      });
      kyc = createdKyc;
    }

    const updatedUser = await IntegrationUserRepo.getIntegrationUserById(existingUser._id);

    if (!updatedUser) {
      throw new Error(`Failed to retrieve updated user ${userId}`);
    }

    return DatabaseMappers.mapDatabaseUserToUnifiedKyc(updatedUser, kyc);
  }

  getSupportedCountries(): Promise<BrailInterfaces.GetSupportedCountriesResponseData> {
    throw new Error('Graph does not support Get Supported Countries functionality');
  }
  getCountryRequirements(countryCode: string): Promise<BrailInterfaces.GetCountryRequirementsResponseData> {
    throw new Error('Graph does not support Get Country Requirements functionality');
  }
  // DOCUMENTS & BENEFICIAL OWNERS
  async listAllDocuments(entityId: string): Promise<UnifiedTypes.UnifiedDocument[]> {
    const existingUser = await IntegrationUserRepo.getIntegrationUserById(new Types.ObjectId(entityId));
    if (!existingUser) {
      throw new Error(`User ${entityId} not found`);
    }

    const userDocuments = await IntegrationKycDocumentRepo.getIntegrationKycDocumentsByUser(existingUser._id);
    if (!userDocuments || userDocuments.length === 0) {
      return [];
    }
    return userDocuments.map((doc) => DatabaseMappers.mapDatabaseDocumentToUnified(doc));
  }

  async retrieveDocument(documentId: string, entityId: string): Promise<UnifiedTypes.UnifiedDocument> {
    const existingUser = await IntegrationUserRepo.getIntegrationUserById(new Types.ObjectId(entityId));
    if (!existingUser) {
      throw new Error(`User ${entityId} not found`);
    }

    const document = await IntegrationKycDocumentRepo.getIntegrationKycDocumentById(new Types.ObjectId(documentId));
    if (!document) {
      throw new Error(`Document ${documentId} not found`);
    }

    return DatabaseMappers.mapDatabaseDocumentToUnified(document);
  }

  async createDocument(
    workspaceId: string,
    entityId: string,
    data: UnifiedTypes.CreateDocumentInput
  ): Promise<UnifiedTypes.UnifiedDocument> {
    const existingUser = await IntegrationUserRepo.getIntegrationUserById(new Types.ObjectId(entityId));
    if (!existingUser || existingUser?.workspaceId.toString() !== workspaceId) {
      throw new Error(`User ${entityId} not found`);
    }
    const requestData = GraphMappers.mapToGraphDocument(data);
    const response = await this.graph.GraphRequests.createDocument(requestData);

    // Save to database
    const databaseDocumentData = GraphMappers.mapGraphToDatabaseKycDocument(
      response.data,
      existingUser.workspaceId,
      existingUser._id,
      data
    );
    const document = await IntegrationKycDocumentRepo.createIntegrationKycDocument(databaseDocumentData);
    if (!document) {
      throw new Error('Failed to create document in database');
    }

    return DatabaseMappers.mapDatabaseDocumentToUnified(document);
  }

  updateDocument(
    workspaceId: string,
    id: string | Types.ObjectId,
    data: Partial<UnifiedTypes.UnifiedDocument>
  ): Promise<UnifiedTypes.UnifiedDocument> {
    throw new Error('Graph Does not support Document Update functionality');
  }

  async listUbo(workspaceId: string, entityId: string): Promise<UnifiedTypes.UnifiedUbo[]> {
    const existingUser = await IntegrationUserRepo.getIntegrationUserById(new Types.ObjectId(entityId));
    if (!existingUser || existingUser?.workspaceId.toString() !== workspaceId) {
      throw new Error(`User ${entityId} not found`);
    }

    if (existingUser.provider !== IntegrationProvider.Graph) {
      throw new Error(`User ${entityId} is not a Graph user`);
    }

    const response = await UboRepo.getAllIntegrationBeneficialOwners(existingUser._id);

    const unifiedUbos = response.map((ubo) => DatabaseMappers.mapDatabaseUboToUnifiedUbo(ubo));
    return unifiedUbos;
  }

  async fetchUbo(workspaceId: string, uboId: string): Promise<UnifiedTypes.UnifiedUbo> {
    const existingUbo = await UboRepo.getIntegrationBeneficialOwnerById(new Types.ObjectId(uboId));
    if (!existingUbo) {
      throw new Error(`Ubo ${uboId} not found`);
    }

    if (existingUbo.provider !== IntegrationProvider.Graph) {
      throw new Error(`Ubo ${uboId} is not a Graph ubo`);
    }

    return DatabaseMappers.mapDatabaseUboToUnifiedUbo(existingUbo);
  }

  async createUbo(workspaceId: string, entityId: string, data: UnifiedTypes.UnifiedUbo): Promise<UnifiedTypes.UnifiedUbo> {
    const existingUser = await IntegrationUserRepo.getIntegrationUserById(new Types.ObjectId(entityId));
    const uboUserExists = await IntegrationUserRepo.getIntegrationUserById(new Types.ObjectId(data.id));
    if (!existingUser || existingUser?.workspaceId.toString() !== workspaceId) {
      throw new Error(`User ${entityId} not found`);
    }
    if (existingUser.provider !== IntegrationProvider.Graph) {
      throw new Error(`User ${entityId} is not a Graph user`);
    }

    if (!uboUserExists || uboUserExists.provider! !== IntegrationProvider.Graph) {
      throw new Error(`Ubo User ${data.id} not found`);
    }

    const requestData = GraphMappers.mapToGraphUbo(data);
    const response = await this.graph.GraphRequests.createUbo(existingUser.providerUserId, requestData);
    const graphUboUser = await this.graph.GraphRequests.fetchPerson(data.id, 'live');
    const databaseUboData = GraphMappers.mapGraphToDatabaseUbo(
      response.data,
      graphUboUser.data,
      new Types.ObjectId(workspaceId),
      existingUser._id
    );
    const createdUbo = await UboRepo.createIntegrationBeneficialOwner(databaseUboData);
    return DatabaseMappers.mapDatabaseUboToUnifiedUbo(createdUbo);
  }

  async updateUbo(workspaceId: string, uboId: string, data: Partial<UnifiedTypes.UnifiedUbo>): Promise<UnifiedTypes.UnifiedUbo> {
    throw new Error('updateUbo not yet implemented for Graph provider');
  }

  async deleteUbo(workspaceId: string, uboId: string): Promise<void> {
    const existingUbo = await UboRepo.getIntegrationBeneficialOwnerById(new Types.ObjectId(uboId));
    if (!existingUbo || existingUbo.workspaceId.toString() !== workspaceId) {
      throw new Error(`Ubo ${uboId} not found`);
    }

    if (existingUbo.provider !== IntegrationProvider.Graph) {
      throw new Error(`Ubo ${uboId} is not a Graph ubo`);
    }
    const businessUser = await IntegrationUserRepo.getIntegrationUserById(existingUbo.integrationUserId);
    if (!businessUser) {
      throw new Error(`Business user not found for UBO ${uboId}`);
    }

    const response = await this.graph.GraphRequests.deleteUbo(businessUser.providerUserId, existingUbo.providerUboId);

    await UboRepo.deleteIntegrationBeneficialOwner(uboId);
  }

  async deleteDocument(workspaceId: string, documentId: string): Promise<void> {
    const existingDocument = await IntegrationKycDocumentRepo.getIntegrationKycDocumentById(new Types.ObjectId(documentId));
    if (!existingDocument || existingDocument.workspaceId.toString() !== workspaceId) {
      throw new Error(`Document ${documentId} not found`);
    }

    const user = await IntegrationUserRepo.getIntegrationUserById(existingDocument.integrationUserId);

    const response = await this.graph.GraphRequests.deleteDocument(existingDocument.providerDocumentId);

    await IntegrationKycDocumentRepo.deleteIntegrationKycDocument(documentId);
  }

  async listBankAccounts(
    workspaceId: string,
    data: UnifiedTypes.ListBankAccountsRequestData,
    userId?: string
  ): Promise<UnifiedTypes.UnifiedBankAccount[]> {
    // Validate user if userId is provided
    if (userId) {
      const existingUser = await IntegrationUserRepo.getIntegrationUserById(new Types.ObjectId(userId));
      if (!existingUser || existingUser?.workspaceId.toString() !== workspaceId) {
        throw new Error(`User ${userId} not found`);
      }
    }

    const filter = DatabaseMappers.buildBankAccountFilter(workspaceId, IntegrationProvider.Graph, data, userId);

    const accounts = await IntegrationAccountRepo.getAllIntegrationAccounts(filter, {
      limit: data.per_page || 100,
      skip: data.page ? (data.page - 1) * (data.per_page || 100) : 0,
      sort: { createdAt: -1 }
    });

    return accounts.map((account) => DatabaseMappers.mapDatabaseAccountToUnified(account));
  }

  async getBankAccount(workspaceId: string, accountId: string): Promise<UnifiedTypes.UnifiedBankAccount> {
    const existingAccount = await IntegrationAccountRepo.getIntegrationAccountById(new Types.ObjectId(accountId));
    if (
      !existingAccount ||
      existingAccount.provider !== IntegrationProvider.Graph ||
      existingAccount.workspaceId !== new Types.ObjectId(workspaceId)
    ) {
      throw new Error(`Account ${accountId} not found`);
    }
    return DatabaseMappers.mapDatabaseAccountToUnified(existingAccount);
  }
  async createBankAccount(
    workspaceId: string,
    userId: string,
    data: UnifiedTypes.CreateBankAccountInput
  ): Promise<UnifiedTypes.UnifiedBankAccount> {
    const existingUser = await IntegrationUserRepo.getIntegrationUserById(new Types.ObjectId(userId));
    if (!existingUser || existingUser.workspaceId.toString() !== workspaceId) {
      throw new Error(`User ${userId} not found`);
    }
    const requestData = GraphMappers.mapToGraphBankAccount(data);
    const createResponse = await this.graph.GraphRequests.createAccount(requestData);

    const accountDetails = await this.graph.GraphRequests.fetchBankAccount(createResponse.data.id);
    const databaseAccountData = GraphMappers.mapGraphToDatabaseAccount(
      accountDetails.data,
      existingUser.workspaceId,
      existingUser._id
    );
    const createdAccount = await IntegrationAccountRepo.createIntegrationAccount(databaseAccountData);
    return DatabaseMappers.mapDatabaseAccountToUnified(createdAccount);
  }

  deleteBankAccount(workspaceId: string, accountId: string): Promise<void> {
    throw new Error('Graph does not support account deletion');
  }

  async updateBankAccount(
    workspaceId: string,
    accountId: string,
    data: Partial<UnifiedTypes.UnifiedBankAccount>
  ): Promise<UnifiedTypes.UnifiedBankAccount> {
    const existingAccount = await IntegrationAccountRepo.getIntegrationAccountById(new Types.ObjectId(accountId));
    if (
      !existingAccount ||
      existingAccount.provider !== IntegrationProvider.Graph ||
      existingAccount.workspaceId.toString() !== workspaceId
    ) {
      throw new Error(`Account ${accountId} not found`);
    }

    const requestData = GraphMappers.mapToGraphBankAccountUpdate(data);
    const response = await this.graph.GraphRequests.updateBankAccount(existingAccount.providerAccountId, requestData);

    // Fetch the updated account details to get complete data
    const accountDetails = await this.graph.GraphRequests.fetchBankAccount(existingAccount.providerAccountId);
    const databaseAccountData = GraphMappers.mapGraphToDatabaseAccount(
      accountDetails.data,
      existingAccount.workspaceId,
      existingAccount.integrationUserId
    );

    const updatedAccount = await IntegrationAccountRepo.updateIntegrationAccount(accountId, databaseAccountData);
    if (!updatedAccount) {
      throw new Error(`Failed to update account ${accountId}`);
    }

    return DatabaseMappers.mapDatabaseAccountToUnified(updatedAccount);
  }

  async addWhitelistAccount(
    workspaceId: string,
    accountId: string,
    data: UnifiedTypes.AddWhitelistAccountsInput
  ): Promise<UnifiedTypes.WhitelistAccount> {
    const existingAccount = await IntegrationAccountRepo.getIntegrationAccountById(new Types.ObjectId(accountId));
    if (
      !existingAccount ||
      existingAccount.workspaceId.toString() !== workspaceId ||
      existingAccount.provider !== IntegrationProvider.Graph
    ) {
      throw new Error(`Account ${accountId} not found`);
    }
    if (!data.accountName || !data.bankId) {
      throw new Error('accountName and bankId are required to add a whitelist account');
    }
    const accountDetails = await this.graph.GraphRequests.addWhitelistAccount(existingAccount.providerAccountId, {
      account_number: data.accountNumber,
      bank_id: data.bankId
    });
    const updatedAccount = await IntegrationAccountRepo.updateIntegrationAccount(accountId, {
      whitelistedAccounts: [
        ...(existingAccount.whitelistedAccounts || []),
        {
          itemId: accountDetails.data.id,
          accountName: data.accountName,
          bankId: data.bankId,
          accountNumber: data.accountNumber,
          status: 'active',
          createdAt: new Date(),
          updatedAt: new Date()
        }
      ]
    });

    return DatabaseMappers.mapDatabaseWhitelistAccountToUnified({
      itemId: accountDetails.data.id,
      accountName: data.accountName,
      bankId: data.bankId,
      accountNumber: data.accountNumber,
      status: 'active',
      createdAt: new Date(),
      updatedAt: new Date()
    });
  }

  async listWhitelistAccounts(workspaceId: string, accountId: string): Promise<UnifiedTypes.WhitelistAccount[]> {
    const existingAccount = await IntegrationAccountRepo.getIntegrationAccountById(new Types.ObjectId(accountId));
    if (
      !existingAccount ||
      existingAccount.workspaceId.toString() !== workspaceId ||
      existingAccount.provider !== IntegrationProvider.Graph
    ) {
      throw new Error(`Account ${accountId} not found`);
    }

    // Fetch from database instead of provider
    if (!existingAccount.whitelistedAccounts || existingAccount.whitelistedAccounts.length === 0) {
      return [];
    }

    return existingAccount.whitelistedAccounts.map((whitelistAccount) =>
      DatabaseMappers.mapDatabaseWhitelistAccountToUnified(whitelistAccount)
    );
  }

  async removeWhitelistAccount(workspaceId: string, accountId: string, whitelistAccountId: string): Promise<void> {
    const existingAccount = await IntegrationAccountRepo.getIntegrationAccountById(new Types.ObjectId(accountId));
    if (
      !existingAccount ||
      existingAccount.workspaceId.toString() !== workspaceId ||
      existingAccount.provider !== IntegrationProvider.Graph
    ) {
      throw new Error(`Account ${accountId} not found`);
    }

    await this.graph.GraphRequests.removeWhitelistAccount(existingAccount.providerAccountId, whitelistAccountId);

    const updatedWhitelistedAccounts = (existingAccount.whitelistedAccounts || []).filter(
      (wa) => wa.itemId !== whitelistAccountId
    );
    await IntegrationAccountRepo.updateIntegrationAccount(accountId, {
      whitelistedAccounts: updatedWhitelistedAccounts
    });

    return;
  }

  async clearWhitelistAccounts(workspaceId: string, accountId: string): Promise<void> {
    const existingAccount = await IntegrationAccountRepo.getIntegrationAccountById(new Types.ObjectId(accountId));
    if (
      !existingAccount ||
      existingAccount.workspaceId.toString() !== workspaceId ||
      existingAccount.provider !== IntegrationProvider.Graph
    ) {
      throw new Error(`Account ${accountId} not found`);
    }

    await this.graph.GraphRequests.clearWhitelistAccounts(existingAccount.providerAccountId);

    await IntegrationAccountRepo.updateIntegrationAccount(accountId, {
      whitelistedAccounts: []
    });
    return;
  }

  async resolveBankAccount(
    data: GraphInterfaces.ResolveBankAccountRequestData
  ): Promise<GraphInterfaces.ResolveBankAccountResponseData> {
    const response = await this.graph.GraphRequests.resolveBankAccount(data);
    return response;
  }

  getAllVirtualAccounts(
    workspaceId: string,
    filters?: UnifiedTypes.ListVirtualAccountsRequestData
  ): Promise<UnifiedTypes.UnifiedVirtualAccount[]> {
    throw new Error('Graph does not support Virtual Accounts');
  }

  getVirtualAccount(workspaceId: string, accountId: string): Promise<UnifiedTypes.UnifiedVirtualAccount> {
    throw new Error('Graph does not support Virtual Accounts');
  }
  createVirtualAccount(
    workspaceId: string,
    userId: string,
    data: UnifiedTypes.CreateVirtualAccountInput
  ): Promise<UnifiedTypes.UnifiedVirtualAccount> {
    throw new Error('Graph does not support Virtual Accounts');
  }

  async updateVirtualAccount(
    workspaceId: string,
    accountId: string,
    data: Partial<UnifiedTypes.UnifiedVirtualAccount>
  ): Promise<UnifiedTypes.UnifiedVirtualAccount> {
    throw new Error('Graph does not support Virtual Accounts');
  }

  deactivateVirtualAccount(workspaceId: string, accountId: string): Promise<void> {
    throw new Error('Graph does not support Virtual Accounts');
  }

  reactivateVirtualAccount(workspaceId: string, accountId: string): Promise<void> {
    throw new Error('Graph does not support Virtual Accounts');
  }

  async getAllVirtualAccountTransactions(
    workspaceId: string,
    data: UnifiedTypes.ListVirtualAccountTransactionsRequestData
  ): Promise<UnifiedTypes.UnifiedVirtualAccountTransaction[]> {
    throw new Error('Graph does not support Virtual Accounts');
  }

  //Cards
  async createCard(workspaceId: string, userId: string, data: UnifiedTypes.CreateCardInput): Promise<UnifiedTypes.UnifiedCard> {
    const existingUser = await IntegrationUserRepo.getIntegrationUserById(new Types.ObjectId(userId));
    if (!existingUser || existingUser.workspaceId.toString() !== workspaceId) {
      throw new Error(`User ${userId} not found`);
    }
    const requestData = GraphMappers.mapToGraphCard(data);
    const response = await this.graph.GraphRequests.createCard(requestData);

    const databaseCardData = GraphMappers.mapGraphToDatabaseCard(response.data, existingUser.workspaceId, existingUser._id);
    const createdCard = await IntegrationCardRepo.createIntegrationCard(databaseCardData);
    return DatabaseMappers.mapDatabaseCardToUnified(createdCard);
  }

  async getCard(workspaceId: string, cardId: string): Promise<UnifiedTypes.UnifiedCard> {
    const existingCard = await IntegrationCardRepo.getIntegrationCardById(new Types.ObjectId(cardId));
    if (
      !existingCard ||
      existingCard.provider !== IntegrationProvider.Graph ||
      existingCard.workspaceId.toString() !== workspaceId
    ) {
      throw new Error(`Card ${cardId} not found`);
    }
    return DatabaseMappers.mapDatabaseCardToUnified(existingCard);
  }

  async listCards(workspaceId: string, filters?: UnifiedTypes.ListCardsRequestData): Promise<UnifiedTypes.UnifiedCard[]> {
    const filter = DatabaseMappers.buildCardFilter(workspaceId, IntegrationProvider.Graph, filters);

    const cards = await IntegrationCardRepo.getAllIntegrationCards(filter, {
      limit: filters?.per_page || 100,
      skip: filters?.page ? (filters.page - 1) * (filters.per_page || 100) : 0,
      sort: { createdAt: -1 }
    });

    return cards.map((card) => DatabaseMappers.mapDatabaseCardToUnified(card));
  }

  async fundCard(workspaceId: string, data: UnifiedTypes.FundCardInput): Promise<UnifiedTypes.UnifiedTransaction> {
    const existingCard = await IntegrationCardRepo.getIntegrationCardById(new Types.ObjectId(data.cardId));
    if (
      !existingCard ||
      existingCard.workspaceId.toString() !== workspaceId ||
      existingCard.provider !== IntegrationProvider.Graph
    ) {
      throw new Error(`Card ${data.cardId} not found`);
    }
    const session = await mongoose.startSession();
    session.startTransaction();
    try {
      const requestData = GraphMappers.mapToGraphFundCard(data, existingCard.providerCardId);
      const response = await this.graph.GraphRequests.fundCard(requestData);

      const existingTxn = await IntegrationTransactionRepo.getIntegrationTransactionByProvider(
        existingCard.workspaceId,
        IntegrationProvider.Graph,
        response.data.id,
        session
      );

      const cardUpdatePayload = GraphMappers.mapGraphFundResponseToCardUpdate(response.data, existingCard);

      if (cardUpdatePayload.balance) {
        // Ensure balance fields are valid numbers
        const bal = cardUpdatePayload.balance;
        if (typeof bal.current !== 'number' || Number.isNaN(bal.current)) delete cardUpdatePayload.balance;
      }

      await IntegrationCardRepo.updateIntegrationCard(existingCard._id, cardUpdatePayload, session);

      // Create transaction if it does not exist, capture created txn
      let resultingTxn: import('../database/models/integrations/transaction').IntegrationTransactionAttributes | null =
        existingTxn || null;

      if (!existingTxn) {
        const txnPayload = GraphMappers.mapGraphFundResponseToTransactionPayload(
          response.data as unknown as Record<string, unknown>,
          existingCard,
          data
        );
        resultingTxn = await IntegrationTransactionRepo.createIntegrationTransaction(txnPayload, session);
      }

      await session.commitTransaction();

      // Ensure we have the transaction to return
      if (!resultingTxn) {
        // Try to fetch by provider id as a fallback
        const fetched = await IntegrationTransactionRepo.getIntegrationTransactionByProvider(
          existingCard.workspaceId,
          IntegrationProvider.Graph,
          response.data.id
        );
        resultingTxn = fetched || null;
      }

      if (!resultingTxn) {
        // As a last resort, return the updated card mapped to unified card
        const finalCard = await IntegrationCardRepo.getIntegrationCardById(existingCard._id);
        if (!finalCard) {
          throw new Error('Failed to retrieve updated card');
        }
        return DatabaseMappers.mapDatabaseCardToUnified(finalCard);
      }

      return DatabaseMappers.mapDatabaseTransactionToUnified(resultingTxn);
    } catch (error) {
      await session.abortTransaction();
      throw error;
    } finally {
      session.endSession();
    }
  }

  async withdrawFromCard(
    workspaceId: string,
    data: UnifiedTypes.WithdrawFromCardInput
  ): Promise<UnifiedTypes.UnifiedTransaction> {
    const existingCard = await IntegrationCardRepo.getIntegrationCardById(new Types.ObjectId(data.cardId));
    if (!existingCard || existingCard.workspaceId.toString() !== workspaceId) {
      throw new Error(`Card ${data.cardId} not found`);
    }

    const requestData = GraphMappers.mapToGraphWithdrawFromCard(data, existingCard.providerCardId);

    const session = await mongoose.startSession();
    session.startTransaction();
    try {
      const response = await this.graph.GraphRequests.withdrawFunds(requestData);

      const existingTxn = await IntegrationTransactionRepo.getIntegrationTransactionByProvider(
        existingCard.workspaceId,
        IntegrationProvider.Graph,
        response.data.id,
        session
      );

      const cardUpdatePayload = GraphMappers.mapGraphWithdrawResponseToCardUpdate(response.data, existingCard);

      if (cardUpdatePayload.balance) {
        // Ensure balance fields are valid numbers
        const bal = cardUpdatePayload.balance;
        if (typeof bal.current !== 'number' || Number.isNaN(bal.current)) delete cardUpdatePayload.balance;
      }

      await IntegrationCardRepo.updateIntegrationCard(existingCard._id, cardUpdatePayload, session);

      // Create transaction if it does not exist, capture created txn
      let resultingTxn: any = existingTxn || null;

      if (!existingTxn) {
        const txnPayload = GraphMappers.mapGraphWithdrawResponseToTransactionPayload(
          response.data as unknown as Record<string, unknown>,
          existingCard,
          data
        );

        resultingTxn = await IntegrationTransactionRepo.createIntegrationTransaction(txnPayload, session);
      }

      await session.commitTransaction();

      // Ensure we have the transaction to return
      if (!resultingTxn) {
        // Try to fetch by provider id as a fallback
        resultingTxn = await IntegrationTransactionRepo.getIntegrationTransactionByProvider(
          existingCard.workspaceId,
          IntegrationProvider.Graph,
          response.data.id
        );
      }

      if (!resultingTxn) {
        // As a last resort, return the updated card mapped to unified card
        const finalCard = await IntegrationCardRepo.getIntegrationCardById(existingCard._id);
        if (!finalCard) {
          throw new Error('Failed to retrieve updated card');
        }
        return DatabaseMappers.mapDatabaseCardToUnified(finalCard) as any;
      }

      return DatabaseMappers.mapDatabaseTransactionToUnified(resultingTxn as any) as any;
    } catch (error) {
      await session.abortTransaction();
      throw error;
    } finally {
      session.endSession();
    }
  }

  async freezeCard(workspaceId: string, cardId: string): Promise<UnifiedTypes.UnifiedCard> {
    const existingCard = await IntegrationCardRepo.getIntegrationCardById(new Types.ObjectId(cardId));
    if (
      !existingCard ||
      existingCard.workspaceId.toString() !== workspaceId ||
      existingCard.provider !== IntegrationProvider.Graph
    ) {
      throw new Error(`Card ${cardId} not found`);
    }

    const response = await this.graph.GraphRequests.freezeCard(existingCard.providerCardId, { status: 'inactive' });

    const updatedCard = await IntegrationCardRepo.updateIntegrationCard(existingCard._id, {
      status: response.data.status as IntegrationCardStatus
    });

    if (!updatedCard) {
      throw new Error(`Failed to update card ${cardId}`);
    }

    return DatabaseMappers.mapDatabaseCardToUnified(updatedCard);
  }

  async unfreezeCard(workspaceId: string, cardId: string): Promise<UnifiedTypes.UnifiedCard> {
    const existingCard = await IntegrationCardRepo.getIntegrationCardById(new Types.ObjectId(cardId));
    if (
      !existingCard ||
      existingCard.workspaceId.toString() !== workspaceId ||
      existingCard.provider !== IntegrationProvider.Graph
    ) {
      throw new Error(`Card ${cardId} not found`);
    }

    const response = await this.graph.GraphRequests.freezeCard(existingCard.providerCardId, { status: 'active' });

    const updatedCard = await IntegrationCardRepo.updateIntegrationCard(existingCard._id, {
      status: response.data.status as IntegrationCardStatus
    });

    if (!updatedCard) {
      throw new Error(`Failed to update card ${cardId}`);
    }

    return DatabaseMappers.mapDatabaseCardToUnified(updatedCard);
  }
  async updateSecureSettings(
    workspaceId: string,
    cardId: string,
    data: UnifiedTypes.UpdateCardSecureSettingsInput
  ): Promise<UnifiedTypes.UnifiedCard> {
    const session = await mongoose.startSession();
    session.startTransaction();

    try {
      // Find the card in the database
      const card = await IntegrationCardRepo.getIntegrationCardById(cardId, session);

      if (!card || card.workspaceId.toString() !== workspaceId) {
        throw new Error(`Card ${cardId} not found`);
      }

      // Graph API only supports updating mobile and pin, not individual security flags
      // We'll store the security settings in the database and optionally update pin if provided
      const updateData: GraphInterfaces.UpdateSecureSettingsRequestData = {};

      if (data.pinEnabled !== undefined && data.metadata?.pin) {
        updateData.pin = data.metadata.pin;
      }
      if (data.metadata?.mobile) {
        updateData.mobile = data.metadata.mobile;
      }

      // Only call Graph API if we have mobile or pin to update
      if (Object.keys(updateData).length > 0) {
        const response = await this.graph.GraphRequests.updateSecureSettings(card.providerCardId, updateData);

        if (response.status !== 'success') {
          throw new Error(`Failed to update secure settings: ${response.message}`);
        }
      }

      // Update the card in the database with the security settings
      const secureSettings = {
        atmWithdrawal: data.atmWithdrawal ?? card.secureSettings?.atmWithdrawal ?? true,
        onlinePayment: data.onlinePayment ?? card.secureSettings?.onlinePayment ?? true,
        contactless: data.contactless ?? card.secureSettings?.contactless ?? true,
        posPayment: data.posPayment ?? card.secureSettings?.posPayment ?? true,
        foreignTransaction: data.foreignTransaction ?? card.secureSettings?.foreignTransaction ?? true
      };

      const updatePayload = {
        secureSettings,
        providerData: {
          ...card.providerData,
          pinSet: data.pinEnabled ?? card.providerData?.pinSet
        },
        updatedAt: new Date()
      };

      const updatedCard = await IntegrationCardRepo.updateIntegrationCard(cardId, updatePayload, session);

      if (!updatedCard) {
        throw new Error(`Failed to update card ${cardId} in database`);
      }

      await session.commitTransaction();
      return DatabaseMappers.mapDatabaseCardToUnified(updatedCard);
    } catch (error) {
      await session.abortTransaction();
      throw error;
    } finally {
      session.endSession();
    }
  }
  async terminateCard(workspaceId: string, cardId: string): Promise<void> {
    const existingCard = await IntegrationCardRepo.getIntegrationCardById(new Types.ObjectId(cardId));
    if (
      !existingCard ||
      existingCard.workspaceId.toString() !== workspaceId ||
      existingCard.provider !== IntegrationProvider.Graph
    ) {
      throw new Error(`Card ${cardId} not found`);
    }

    await this.graph.GraphRequests.closeCard(existingCard.providerCardId);

    await IntegrationCardRepo.deleteIntegrationCard(cardId);
  }

  async registerVirtualCardUser(
    workspaceId: string,
    data: UnifiedTypes.RegisterVirtualCardUserInput
  ): Promise<UnifiedTypes.UnifiedCardUser> {
    throw new Error('Graph does not support virtual card user registration');
  }

  async listCardUsers(workspaceId: string): Promise<UnifiedTypes.UnifiedCardUser[]> {
    throw new Error('Graph does not support listing card users');
  }

  async getCardUser(workspaceId: string, cardUserId: string): Promise<UnifiedTypes.UnifiedCardUser> {
    throw new Error('Graph does not support retrieving card users');
  }

  async retrieveWalletBalance(
    workspaceId: string,
    userId: string,
    chain?: string,
    currency?: string
  ): Promise<UnifiedTypes.UnifiedWalletBalance> {
    throw new Error('Graph does not support wallet balance retrieval');
  }

  async listExternalWallets(
    workspaceId: string,
    userId: string,
    filters?: UnifiedTypes.ListExternalWalletsRequestData
  ): Promise<UnifiedTypes.UnifiedExternalWallet[]> {
    throw new Error('Graph does not support external wallets');
  }

  async retrieveExternalWallet(
    workspaceId: string,
    userId: string,
    externalWalletId: string
  ): Promise<UnifiedTypes.UnifiedExternalWallet> {
    throw new Error('Graph does not support external wallets');
  }

  async addWallets(workspaceId: string, userId: string, chains: string[]): Promise<UnifiedTypes.UnifiedUser> {
    throw new Error('Graph does not support adding wallets');
  }

  async createExternalWallet(
    workspaceId: string,
    userId: string,
    data: { address: string; chain: string; name: string; referenceId: string }
  ): Promise<UnifiedTypes.UnifiedExternalWallet> {
    throw new Error('Graph does not support creating external wallets');
  }

  async listWalletDeposits(
    workspaceId: string,
    userId: string,
    filters: UnifiedTypes.ListWalletDepositsRequestData
  ): Promise<UnifiedTypes.UnifiedWalletDeposit[]> {
    throw new Error('Graph does not support wallet deposits');
  }

  async retrieveWalletDeposit(
    workspaceId: string,
    userId: string,
    depositId: string
  ): Promise<UnifiedTypes.UnifiedWalletDeposit> {
    throw new Error('Graph does not support HiFi wallet deposits');
  }

  async listWalletAccounts(
    workspaceId: string,
    filters?: UnifiedTypes.ListWalletAccountsRequestData
  ): Promise<UnifiedTypes.UnifiedWalletAccount[]> {
    const requestData = GraphMappers.mapToGraphListWalletAccountsRequest(filters);
    const response = await this.graph.GraphRequests.listWalletAccounts(requestData);

    const walletAccounts: UnifiedTypes.UnifiedWalletAccount[] = [];

    for (const wallet of response.data) {
      // Find or create integration user by holder_id
      let integrationUser = await IntegrationUserRepo.getIntegrationUserByProvider(
        new Types.ObjectId(workspaceId),
        IntegrationProvider.Graph,
        wallet.holder_id
      );

      if (!integrationUser) {
        continue; // Skip wallets for users not in our system
      }

      // Check if account already exists in database
      let existingAccount = await IntegrationAccountRepo.getIntegrationAccountByProvider(
        new Types.ObjectId(workspaceId),
        IntegrationProvider.Graph,
        wallet.id
      );

      if (!existingAccount) {
        // Create new account record
        const accountData = GraphMappers.mapGraphWalletAccountToDatabaseAccount(
          wallet,
          new Types.ObjectId(workspaceId),
          integrationUser._id
        );

        existingAccount = await IntegrationAccountRepo.createIntegrationAccount(accountData);
      } else {
        // Update existing account
        const accountData = GraphMappers.mapGraphWalletAccountToDatabaseAccount(
          wallet,
          new Types.ObjectId(workspaceId),
          integrationUser._id
        );

        existingAccount = await IntegrationAccountRepo.updateIntegrationAccount(existingAccount._id, accountData);
      }

      walletAccounts.push(GraphMappers.mapGraphWalletAccountToUnified(wallet));
    }

    return walletAccounts;
  }

  async fetchDeposit(workspaceId: string, depositId: string): Promise<UnifiedTypes.UnifiedDeposit> {
    const response = await this.graph.GraphRequests.fetchDeposit(depositId);
    return GraphMappers.mapGraphDepositToUnified(response.data);
  }

  async listDeposits(
    workspaceId: string,
    filters?: UnifiedTypes.ListDepositsRequestData
  ): Promise<UnifiedTypes.UnifiedDeposit[]> {
    const requestData = GraphMappers.mapToGraphListDepositsRequest(filters);
    const response = await this.graph.GraphRequests.listDeposits(requestData);

    return response.data.map((deposit) => GraphMappers.mapGraphDepositToUnified(deposit));
  }

  async mockDeposit(workspaceId: string, data: UnifiedTypes.MockDepositInput): Promise<string> {
    const requestData = GraphMappers.mapToGraphMockDepositRequest(data);
    const response = await this.graph.GraphRequests.mockDeposit(requestData);
    return response.data;
  }

  async fetchWalletAccount(workspaceId: string, accountId: string): Promise<UnifiedTypes.UnifiedWalletAccount> {
    const response = await this.graph.GraphRequests.fetchWalletAccount(accountId);

    // Find or create integration user by holder_id
    const integrationUser = await IntegrationUserRepo.getIntegrationUserByProvider(
      new Types.ObjectId(workspaceId),
      IntegrationProvider.Graph,
      response.data.holder_id
    );

    if (integrationUser) {
      // Check if account already exists in database
      let existingAccount = await IntegrationAccountRepo.getIntegrationAccountByProvider(
        new Types.ObjectId(workspaceId),
        IntegrationProvider.Graph,
        response.data.id
      );

      if (!existingAccount) {
        // Create new account record
        const accountData = GraphMappers.mapGraphWalletAccountToDatabaseAccount(
          response.data,
          new Types.ObjectId(workspaceId),
          integrationUser._id
        );
        await IntegrationAccountRepo.createIntegrationAccount(accountData);
      } else {
        // Update existing account
        const accountData = GraphMappers.mapGraphWalletAccountToDatabaseAccount(
          response.data,
          new Types.ObjectId(workspaceId),
          integrationUser._id
        );
        await IntegrationAccountRepo.updateIntegrationAccount(existingAccount._id, accountData);
      }
    }

    return GraphMappers.mapGraphWalletAccountToUnified(response.data);
  }

  async getWallets(workspaceId: string): Promise<any> {
    throw new Error('Graph does not support Brail wallet endpoints');
  }

  async initializeCollection(workspaceId: string, data: BrailInterfaces.InitializeCollectionRequestData): Promise<any> {
    throw new Error('Graph does not support Brail collections');
  }

  async createAccount(userId: string, data: Record<string, unknown>): Promise<UnifiedTypes.UnifiedBankAccount> {
    return {
      id: 'acc_' + Date.now(),
      provider: 'graph',
      holderId: userId,
      holderType: 'person',
      accountNumber: data.account_number,
      currency: data.currency,
      balance: 0,
      status: 'active',
      createdAt: new Date().toISOString()
    } as UnifiedTypes.UnifiedBankAccount;
  }

  async listAccounts(userId: string): Promise<UnifiedTypes.UnifiedBankAccount[]> {
    return [];
  }

  async deleteAccount(accountId: string): Promise<void> {
    // DELETE /bank_account/{account_id}
  }

  async getAllTransactions(
    workspaceId: string,
    filters?: UnifiedTypes.ListTransactionsRequestData
  ): Promise<UnifiedTypes.UnifiedTransaction[]> {
    const workspaceObjectId = new Types.ObjectId(workspaceId);

    // Build database filter
    const dbFilter: any = {
      workspaceId: workspaceObjectId,
      provider: IntegrationProvider.Graph
    };

    // Apply transaction category filter
    if (filters?.transactionCategory && filters.transactionCategory !== 'all') {
      dbFilter.category = filters.transactionCategory;
    }

    // Apply additional filters
    if (filters?.status) dbFilter.status = filters.status;
    if (filters?.currency) dbFilter.currency = filters.currency;
    if (filters?.transactionType) dbFilter.type = filters.transactionType;
    if (filters?.accountId) dbFilter['accountDetails.accountId'] = filters.accountId;
    if (filters?.cardId) dbFilter['cardDetails.cardId'] = filters.cardId;

    // Apply date filters
    if (filters?.createdAfter || filters?.from) {
      dbFilter.createdAt = { ...dbFilter.createdAt, $gte: new Date(filters.createdAfter || filters.from!) };
    }
    if (filters?.createdBefore || filters?.to) {
      dbFilter.createdAt = { ...dbFilter.createdAt, $lte: new Date(filters.createdBefore || filters.to!) };
    }

    // Fetch from database
    const dbTransactions = await IntegrationTransactionRepo.getAllIntegrationTransactions(dbFilter, {
      limit: filters?.limit || filters?.perPage || 100,
      skip: filters?.skip || ((filters?.page || 1) - 1) * (filters?.perPage || 100)
    });

    // Map to unified format
    return dbTransactions.map((tx) => DatabaseMappers.mapDatabaseTransactionToUnified(tx));
  }

  async getTransaction(workspaceId: string, transactionId: string): Promise<UnifiedTypes.UnifiedTransaction> {
    const workspaceObjectId = new Types.ObjectId(workspaceId);

    // Fetch directly from database
    const dbTransaction = await IntegrationTransactionRepo.getIntegrationTransactionByProvider(
      workspaceObjectId,
      IntegrationProvider.Graph,
      transactionId
    );

    if (!dbTransaction) {
      throw new Error(`Transaction ${transactionId} not found`);
    }

    return DatabaseMappers.mapDatabaseTransactionToUnified(dbTransaction);
  }

  async createCryptoTransfer(
    workspaceId: string,
    data: UnifiedTypes.CreateCryptoTransferInput
  ): Promise<UnifiedTypes.UnifiedTransaction> {
    throw new Error('Graph does not support crypto transfers');
  }

  async createBatchCryptoTransfer(
    workspaceId: string,
    data: UnifiedTypes.CreateBatchCryptoTransferInput
  ): Promise<UnifiedTypes.UnifiedTransaction> {
    throw new Error('Graph does not support batch crypto transfers');
  }

  // BRIDGING REQUESTS
  async listBridgingRequests(
    workspaceId: string,
    filters?: UnifiedTypes.ListBridgingRequestsRequestData
  ): Promise<UnifiedTypes.UnifiedBridgingRequest[]> {
    throw new Error('Graph does not support bridging requests');
  }

  async retrieveBridgingRequest(workspaceId: string, transferId: string): Promise<UnifiedTypes.UnifiedBridgingRequest> {
    throw new Error('Graph does not support bridging requests');
  }

  async createBridgingRequest(
    workspaceId: string,
    data: UnifiedTypes.CreateBridgingRequestInput
  ): Promise<UnifiedTypes.UnifiedBridgingRequest> {
    throw new Error('Graph does not support bridging requests');
  }

  async acceptBridgingRequest(workspaceId: string, transferId: string): Promise<UnifiedTypes.UnifiedBridgingRequest> {
    throw new Error('Graph does not support bridging requests');
  }

  // SWAPS
  async listSwaps(workspaceId: string, filters?: UnifiedTypes.ListSwapsRequestData): Promise<UnifiedTypes.UnifiedSwap[]> {
    throw new Error('Graph does not support swaps');
  }

  async retrieveSwap(workspaceId: string, swapId: string): Promise<UnifiedTypes.UnifiedSwap> {
    throw new Error('Graph does not support swaps');
  }

  async createSwap(workspaceId: string, data: UnifiedTypes.CreateSwapInput): Promise<UnifiedTypes.UnifiedSwap> {
    throw new Error('Graph does not support swaps');
  }

  async acceptSwap(workspaceId: string, swapId: string): Promise<UnifiedTypes.UnifiedSwap> {
    throw new Error('Graph does not support swaps');
  }

  async initializeSwap(workspaceId: string, data: UnifiedTypes.InitializeSwapInput): Promise<UnifiedTypes.UnifiedSwap> {
    throw new Error('Graph does not support swaps');
  }

  async finalizeSwap(workspaceId: string, swapId: string): Promise<UnifiedTypes.UnifiedSwap> {
    throw new Error('Graph does not support swaps');
  }

  // ==================== PAYOUT METHODS ====================

  async createPayoutDestination(
    workspaceId: string,
    integrationUserId: string,
    data: UnifiedTypes.CreatePayoutDestinationInput
  ): Promise<UnifiedTypes.UnifiedPayoutDestination> {
    const graphData = GraphMappers.mapToGraphPayoutDestination(data);
    const response = await this.graph.GraphRequests.createPayoutDestination(graphData);

    // Fetch the created destination
    const destinations = await this.graph.GraphRequests.listPayoutDestinations();
    const createdDestination = destinations.data.find((d: any) => d.label === data.label && d.account_id === data.accountId);

    if (!createdDestination) {
      throw new Error('Failed to retrieve created payout destination');
    }

    // Save to database
    const databaseData = GraphMappers.mapGraphPayoutDestinationToDatabase(
      createdDestination,
      new Types.ObjectId(workspaceId),
      new Types.ObjectId(integrationUserId)
    );
    await IntegrationPayoutDestinationRepo.createIntegrationPayoutDestination(databaseData as any);

    return GraphMappers.mapGraphPayoutDestinationToUnified(createdDestination);
  }

  async fetchPayoutDestination(workspaceId: string, destinationId: string): Promise<UnifiedTypes.UnifiedPayoutDestination> {
    const response = await this.graph.GraphRequests.fetchPayoutDestination(destinationId);
    return GraphMappers.mapGraphPayoutDestinationToUnified(response.data);
  }

  async listPayoutDestinations(workspaceId: string, userId?: string): Promise<UnifiedTypes.UnifiedPayoutDestination[]> {
    const response = await this.graph.GraphRequests.listPayoutDestinations();
    return response.data.map(GraphMappers.mapGraphPayoutDestinationToUnified);
  }

  async createPayout(
    workspaceId: string,
    integrationUserId: string,
    data: UnifiedTypes.CreatePayoutInput
  ): Promise<UnifiedTypes.UnifiedPayout> {
    const graphData = GraphMappers.mapToGraphPayout(data);
    const response = await this.graph.GraphRequests.createPayout(graphData);

    const payout = response.data.payout;
    const unifiedPayout = GraphMappers.mapGraphPayoutToUnified(payout);

    // Save transaction to database
    const databaseData = GraphMappers.mapGraphPayoutToDatabaseTransaction(
      payout,
      new Types.ObjectId(workspaceId),
      new Types.ObjectId(integrationUserId)
    );
    await IntegrationTransactionRepo.createIntegrationTransaction(databaseData as any);

    return unifiedPayout;
  }

  async fetchPayout(workspaceId: string, payoutId: string): Promise<UnifiedTypes.UnifiedPayout> {
    const response = await this.graph.GraphRequests.fetchPayout(payoutId);
    return GraphMappers.mapGraphPayoutToUnified(response.data);
  }

  async listPayouts(workspaceId: string, filters?: UnifiedTypes.ListPayoutsRequestData): Promise<UnifiedTypes.UnifiedPayout[]> {
    const requestData: GraphInterfaces.ListPayoutsRequestData = {
      page: filters?.page,
      per_page: filters?.per_page || filters?.perPage
    };

    const response = await this.graph.GraphRequests.listPayouts(requestData);
    return response.data.map(GraphMappers.mapGraphPayoutToUnified);
  }

  // Graph doesn't have offramp endpoints - these delegate to payout methods
  async listOfframps(workspaceId: string, filters?: UnifiedTypes.ListPayoutsRequestData): Promise<UnifiedTypes.UnifiedPayout[]> {
    return this.listPayouts(workspaceId, filters);
  }

  async retrieveOfframp(workspaceId: string, transferId: string): Promise<UnifiedTypes.UnifiedPayout> {
    return this.fetchPayout(workspaceId, transferId);
  }

  async retrieveOfframpRate(data: UnifiedTypes.RetrieveOfframpRateInput): Promise<UnifiedTypes.UnifiedOfframpRate> {
    throw new Error('Graph does not provide separate exchange rate endpoints for payouts');
  }

  async createOfframp(
    workspaceId: string,
    integrationUserId: string,
    data: UnifiedTypes.CreatePayoutInput
  ): Promise<UnifiedTypes.UnifiedPayout> {
    return this.createPayout(workspaceId, integrationUserId, data);
  }

  async acceptOfframpQuote(workspaceId: string, transferId: string): Promise<UnifiedTypes.UnifiedPayout> {
    throw new Error('Graph does not use quote acceptance flow for payouts');
  }

  async addBeneficiary(data: any): Promise<UnifiedTypes.UnifiedBeneficiary> {
    return {
      id: 'ben_' + Date.now(),
      provider: IntegrationProvider.Graph,
      name: data.name,
      accountNumber: data.accountNumber,
      country: data.country,
      currency: data.currency,
      status: 'active',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
  }

  async getBeneficiary(beneficiaryId: string): Promise<UnifiedTypes.UnifiedBeneficiary> {
    return { id: beneficiaryId } as UnifiedTypes.UnifiedBeneficiary;
  }
  async listBeneficiaries(): Promise<UnifiedTypes.UnifiedBeneficiary[]> {
    return [];
  }

  async addDocument(entityId: string, data: any): Promise<UnifiedTypes.UnifiedDocument> {
    return {
      id: 'doc_' + Date.now(),
      entityId,
      type: data.type,
      url: data.url,
      status: UnifiedTypes.DocumentStatus.Pending,
      createdAt: new Date().toISOString()
    };
  }

  async getDocument(documentId: string): Promise<UnifiedTypes.UnifiedDocument> {
    return { id: documentId } as UnifiedTypes.UnifiedDocument;
  }

  async listDocuments(entityId: string): Promise<UnifiedTypes.UnifiedDocument[]> {
    return [];
  }

  async finalizePayout(workspaceId: string, transactionId: string): Promise<UnifiedTypes.UnifiedPayout> {
    throw new Error('Graph does not support finalizePayout');
  }

  async attachPayoutDocument(payoutId: string, fileBuffer: Buffer, fileName: string, name: string, type: string): Promise<void> {
    throw new Error('Graph does not support attachPayoutDocument');
  }

  async getAllExchangeRates(workspaceId: string): Promise<UnifiedTypes.UnifiedExchangeRates> {
    throw new Error('Graph does not support exchange rates');
  }

  async getExchangeRateByCurrency(
    workspaceId: string,
    fromCurrency: string,
    toCurrency: string
  ): Promise<UnifiedTypes.UnifiedOfframpRate> {
    throw new Error('Graph does not support exchange rates');
  }

  async listSupportedBanks(country: string, currency: string): Promise<UnifiedTypes.UnifiedSupportedBank[]> {
    throw new Error('Graph does not support listSupportedBanks');
  }

  // ==================== HiFi Bridge Specific Methods ====================

  async listPendingTransferApprovals(
    workspaceId: string,
    filters?: HifiBridgeInterfaces.ListPendingTransferApprovalsRequestData
  ): Promise<HifiBridgeInterfaces.ListPendingTransferApprovalsResponseData> {
    throw new NotImplementedError('Graph does not support transfer approval functionality');
  }

  async getTransferApproval(
    workspaceId: string,
    transferId: string
  ): Promise<HifiBridgeInterfaces.GetTransferApprovalResponseData> {
    throw new NotImplementedError('Graph does not support transfer approval functionality');
  }

  async approveTransfer(
    workspaceId: string,
    transferId: string,
    data: HifiBridgeInterfaces.ApproveTransferRequestData
  ): Promise<HifiBridgeInterfaces.ApproveTransferResponseData> {
    throw new NotImplementedError('Graph does not support transfer approval functionality');
  }

  async rejectTransfer(
    workspaceId: string,
    transferId: string,
    data: HifiBridgeInterfaces.RejectTransferRequestData
  ): Promise<HifiBridgeInterfaces.RejectTransferResponseData> {
    throw new NotImplementedError('Graph does not support transfer approval functionality');
  }

  async listSettlementRules(
    workspaceId: string,
    filters?: HifiBridgeInterfaces.ListSettlementRulesRequestData
  ): Promise<HifiBridgeInterfaces.ListSettlementRulesResponseData> {
    throw new NotImplementedError('Graph does not support settlement rule functionality');
  }

  async retrieveSettlementRule(workspaceId: string, ruleId: string): Promise<HifiBridgeInterfaces.SettlementRuleResponse> {
    throw new NotImplementedError('Graph does not support settlement rule functionality');
  }

  async createSettlementRule(
    workspaceId: string,
    data: HifiBridgeInterfaces.CreateSettlementRuleRequestData
  ): Promise<HifiBridgeInterfaces.SettlementRuleResponse> {
    throw new NotImplementedError('Graph does not support settlement rule functionality');
  }

  async updateSettlementRule(
    workspaceId: string,
    ruleId: string,
    data: HifiBridgeInterfaces.UpdateSettlementRuleRequestData
  ): Promise<HifiBridgeInterfaces.SettlementRuleResponse> {
    throw new NotImplementedError('Graph does not support settlement rule functionality');
  }

  async applySettlementRule(
    workspaceId: string,
    userId: string,
    accountId: string,
    ruleId: string
  ): Promise<HifiBridgeInterfaces.ApplySettlementRuleResponseData> {
    throw new NotImplementedError('Graph does not support settlement rule functionality');
  }

  async deleteSettlementRule(
    workspaceId: string,
    ruleId: string
  ): Promise<HifiBridgeInterfaces.DeleteSettlementRuleResponseData> {
    throw new NotImplementedError('Graph does not support settlement rule functionality');
  }

  async removeSettlementRule(
    workspaceId: string,
    userId: string,
    accountId: string
  ): Promise<HifiBridgeInterfaces.ApplySettlementRuleResponseData> {
    throw new NotImplementedError('Graph does not support settlement rule functionality');
  }

  // ==================== HiFi Bridge UNIQUE Methods ====================

  async uploadFile(file: File): Promise<HifiBridgeInterfaces.FileUploadResult> {
    throw new NotImplementedError('Graph does not support file upload functionality');
  }

  async generateTosLink(data: HifiBridgeInterfaces.ToSLink): Promise<HifiBridgeInterfaces.ToSLinkObject> {
    throw new NotImplementedError('Graph does not support ToS link generation functionality');
  }

  async retrieveTosLinkStatus(signedAgreementId: string): Promise<HifiBridgeInterfaces.ToSLinkRecordStatusObject> {
    throw new NotImplementedError('Graph does not support ToS link status retrieval functionality');
  }

  // ==================== Graph UNIQUE Methods ====================

  async listBanks(): Promise<GraphInterfaces.ListBanksResponseData> {
    const response = await this.graph.GraphRequests.listBanks();
    return response;
  }

  async createConversion(
    data: GraphInterfaces.CreateConversionRequestData
  ): Promise<GraphInterfaces.CreateConversionResponseData> {
    const response = await this.graph.GraphRequests.createConversion(data);
    return response;
  }

  async fetchConversion(conversionId: string): Promise<GraphInterfaces.FetchConversionResponseData> {
    const response = await this.graph.GraphRequests.fetchConversion(conversionId);
    return response;
  }

  // ==================== Address Methods ====================

  async createAddress(
    workspaceId: string,
    data: GraphInterfaces.CreateAddressRequestData
  ): Promise<GraphInterfaces.CreateAddressResponseData> {
    const response = await this.graph.GraphRequests.createAddress(data);
    return response;
  }

  async fetchAddress(workspaceId: string, addressId: string): Promise<GraphInterfaces.FetchAddressResponseData> {
    const response = await this.graph.GraphRequests.fetchAddress(addressId);
    return response;
  }

  async listAddresses(
    workspaceId: string,
    filters?: GraphInterfaces.ListAddressesRequestData
  ): Promise<GraphInterfaces.ListAddressesResponseData> {
    const response = await this.graph.GraphRequests.listAddresses(filters);
    return response;
  }
}

// Brails Adapter
export class BrailsAdapter implements IProviderAdapter {
  private brail: BrailIntegration;

  constructor() {
    this.brail = new BrailIntegration();
  }
  async createUser(
    data: UnifiedTypes.CreateUserInput,
    workspaceId: string
  ): Promise<UnifiedTypes.CreateUserResponse | UnifiedTypes.CreateBusinessResponse> {
    if (data.type === 'individual') {
      const requestData = BrailMappers.mapToBrailIndividualUser(data);
      const response = await this.brail.BrailRequests.createCustomer(requestData);
      const databaseUserData = BrailMappers.mapBrailToDatabaseUser(
        new Types.ObjectId(workspaceId),
        requestData,
        response,
        'individual'
      );
      const databaseUser = await IntegrationUserRepo.createIntegrationUser(databaseUserData);
      if (!databaseUser) {
        throw new Error('Failed to create individual user in database');
      }
      return BrailMappers.mapBrailIndividualToUnifiedResponse(response);
    } else {
      const requestData = BrailMappers.mapToBrailBusinessUser(data);
      const response = await this.brail.BrailRequests.createCustomer(requestData);
      const databaseUserData = BrailMappers.mapBrailToDatabaseUser(
        new Types.ObjectId(workspaceId),
        requestData,
        response,
        'business'
      );
      const databaseUser = await IntegrationUserRepo.createIntegrationUser(databaseUserData);
      if (!databaseUser) {
        throw new Error('Failed to create business user in database');
      }
      return BrailMappers.mapBrailBusinessToUnifiedResponse(response);
    }
  }

  async getUser(userId: string, workspaceId: string): Promise<UnifiedTypes.UnifiedUser> {
    const user = await IntegrationUserRepo.getIntegrationUserByProvider(workspaceId, IntegrationProvider.Brail, userId);

    if (!user) {
      throw new Error(`User ${userId} not found`);
    }

    return DatabaseMappers.mapDatabaseUserToUnified(user);
  }

  async listUsers(workspaceId: string, filters?: any): Promise<UnifiedTypes.UnifiedUser[]> {
    const users = await IntegrationUserRepo.getAllIntegrationUsers(
      {
        workspaceId,
        provider: IntegrationProvider.Brail,
        ...filters
      },
      {
        limit: filters?.limit || 100,
        skip: filters?.skip || 0,
        sort: filters?.sort || { createdAt: -1 }
      }
    );

    return users.map((user) => DatabaseMappers.mapDatabaseUserToUnified(user));
  }

  async updateUser(
    workspaceId: string,
    userId: string,
    data: Partial<UnifiedTypes.UnifiedUser>
  ): Promise<UnifiedTypes.UnifiedUser> {
    const existingUser = await IntegrationUserRepo.getIntegrationUserByProvider(workspaceId, IntegrationProvider.Brail, userId);

    if (!existingUser) {
      throw new Error(`User ${userId} not found`);
    }

    const updateData = BrailMappers.mapToBrailUserUpdate(data);
    const response = await this.brail.BrailRequests.updateCustomer(userId, updateData);
    const unifiedResponse =
      existingUser.userType === 'individual'
        ? BrailMappers.mapBrailUpdateToUnifiedResponse(response)
        : BrailMappers.mapBrailUpdateBusinessToUnifiedResponse(response);
    const updatePayload = DatabaseMappers.parseUpdatePayload(data, unifiedResponse, existingUser);
    await IntegrationUserRepo.updateIntegrationUser(existingUser._id, updatePayload);
    const updatedUser = await IntegrationUserRepo.getIntegrationUserById(existingUser._id);

    if (!updatedUser) {
      throw new Error(`Failed to retrieve updated user ${userId}`);
    }

    return DatabaseMappers.mapDatabaseUserToUnified(updatedUser);
  }

  listAllKycStatuses(data: HifiBridgeInterfaces.ListAllKycStatusesRequestData): Promise<HifiBridgeInterfaces.KycStatusObject[]> {
    throw new Error('Brails does not provide list all KycStatus functionality');
  }
  retrieveKycInfo(userId: string): Promise<HifiBridgeInterfaces.RetrieveKycInfoResponse> {
    throw new Error('Brails does not provide Retrieve KycInfo functionality');
  }
  retrieveKycStatus(userId: string): Promise<UnifiedTypes.KycStatus> {
    throw new Error('Brails does not provide Retrieve KycStatus functionality');
  }

  retrieveKycRequirements(userId: string, rails: HifiBridgeInterfaces.RailsEnum): Promise<UnifiedTypes.KycRequirements> {
    throw new Error('Brails does not provide Retrieve KycRequirements functionality');
  }

  updateKyc(
    workspaceId: string,
    userId: string,
    data: HifiBridgeInterfaces.IndividualKycUpdate | HifiBridgeInterfaces.BusinessKycUpdate
  ): Promise<HifiBridgeInterfaces.RetrieveKycInfoResponse> {
    throw new Error('Brails does not provide Update Kyc functionality');
  }

  submitKyc(userId: string, data: HifiBridgeInterfaces.SubmitKycRequest): Promise<HifiBridgeInterfaces.SubmitKycResponse> {
    throw new Error('Brails does not provide Submit Kyc functionality');
  }

  async getSupportedCountries(): Promise<BrailInterfaces.GetSupportedCountriesResponseData> {
    const response = await this.brail.BrailRequests.getSupportedCountries();
    return response;
  }

  async getCountryRequirements(countryCode: string): Promise<BrailInterfaces.GetCountryRequirementsResponseData> {
    const response = await this.brail.BrailRequests.getCountryRequirements(countryCode);
    return response;
  }

  async upgradePersonKyc(
    workspaceId: string,
    userId: string,
    data: GraphInterfaces.UpgradePersonKycRequestData
  ): Promise<UnifiedTypes.UnifiedUser> {
    throw new Error('Brails does not support Upgrade Person Kyc functionality');
  }

  async listAllDocuments(entityId: string): Promise<UnifiedTypes.UnifiedDocument[]> {
    throw new Error('Brails does not support documents');
  }

  async retrieveDocument(documentId: string, entityId: string): Promise<UnifiedTypes.UnifiedDocument> {
    throw new Error('Brails does not support documents');
  }

  async createDocument(
    workspaceId: string,
    entityId: string,
    data: UnifiedTypes.CreateDocumentInput
  ): Promise<UnifiedTypes.UnifiedDocument> {
    throw new Error('Brails does not support document uploads');
  }

  async updateDocument(
    workspaceId: string,
    id: string | Types.ObjectId,
    data: Partial<UnifiedTypes.UnifiedDocument>
  ): Promise<UnifiedTypes.UnifiedDocument> {
    throw new Error('Brails does not support documents');
  }

  async listUbo(workspaceId: string, entityId: string): Promise<UnifiedTypes.UnifiedUbo[]> {
    throw new Error('Brails does not support UBOS');
  }

  async fetchUbo(workspaceId: string, uboId: string): Promise<UnifiedTypes.UnifiedUbo> {
    throw new Error('Brails does not support UBOS');
  }

  createUbo(workspaceId: string, entityId: string, data: UnifiedTypes.UnifiedUbo): Promise<UnifiedTypes.UnifiedUbo> {
    throw new Error('Brails does not support UBOS');
  }

  async updateUbo(workspaceId: string, uboId: string, data: Partial<UnifiedTypes.UnifiedUbo>): Promise<UnifiedTypes.UnifiedUbo> {
    throw new Error('Brails does not support UBOS');
  }

  deleteUbo(workspaceId: string, uboId: string): Promise<void> {
    throw new Error('Brails does not support UBOS');
  }

  deleteDocument(workspaceId: string, documentId: string): Promise<void> {
    throw new Error('Brails does not support documents');
  }

  listBankAccounts(
    workspaceId: string,
    data: UnifiedTypes.ListBankAccountsRequestData,
    userId?: string
  ): Promise<UnifiedTypes.UnifiedBankAccount[]> {
    throw new Error('Brails does not support bank accounts');
  }

  getBankAccount(workspaceId: string, accountId: string): Promise<UnifiedTypes.UnifiedBankAccount> {
    throw new Error('Brails does not support bank accounts');
  }
  async createBankAccount(workspaceId: string, userId: string, data: any): Promise<UnifiedTypes.UnifiedBankAccount> {
    throw new Error('Brails does not support bank account creation');
  }

  deleteBankAccount(workspaceId: string, accountId: string): Promise<void> {
    throw new Error('Brails does not support bank accounts');
  }

  updateBankAccount(
    workspaceId: string,
    accountId: string,
    data: Partial<UnifiedTypes.UnifiedBankAccount>
  ): Promise<UnifiedTypes.UnifiedBankAccount> {
    throw new Error('Brails does not support bank accounts');
  }

  addWhitelistAccount(
    workspaceId: string,
    accountId: string,
    data: UnifiedTypes.AddWhitelistAccountsInput
  ): Promise<UnifiedTypes.UnifiedBankAccount> {
    throw new Error('Brails does not support whitelist accounts');
  }

  listWhitelistAccounts(workspaceId: string, accountId: string): Promise<UnifiedTypes.WhitelistAccount[]> {
    throw new Error('Brails does not support whitelist accounts');
  }

  removeWhitelistAccount(workspaceId: string, accountId: string, whitelistAccountId: string): Promise<void> {
    throw new Error('Brails does not support whitelist accounts');
  }

  clearWhitelistAccounts(workspaceId: string, accountId: string): Promise<void> {
    throw new Error('Brails does not support whitelist accounts');
  }

  resolveBankAccount(
    data: GraphInterfaces.ResolveBankAccountRequestData
  ): Promise<GraphInterfaces.ResolveBankAccountResponseData> {
    throw new Error('Brails does not support bank account resolution');
  }

  async getAllVirtualAccounts(
    workspaceId: string,
    filters?: UnifiedTypes.ListVirtualAccountsRequestData
  ): Promise<UnifiedTypes.UnifiedVirtualAccount[]> {
    const filter = DatabaseMappers.buildVirtualAccountFilter(workspaceId, IntegrationProvider.Brail, filters);

    const limitValue = filters?.limit || 100;
    const limit = typeof limitValue === 'string' ? parseInt(limitValue, 10) : limitValue;
    const skip = filters?.page ? (filters.page - 1) * limit : 0;

    const accounts = await IntegrationAccountRepo.getAllIntegrationAccounts(filter, {
      limit,
      skip,
      sort: filters?.sort || { createdAt: -1 }
    });

    return accounts.map((account) => DatabaseMappers.mapDatabaseAccountToUnifiedVirtualAccount(account));
  }

  async getVirtualAccount(workspaceId: string, accountId: string): Promise<UnifiedTypes.UnifiedVirtualAccount> {
    const existingAccount = await IntegrationAccountRepo.getIntegrationAccountById(new Types.ObjectId(accountId));
    if (
      !existingAccount ||
      existingAccount.provider !== IntegrationProvider.Brail ||
      existingAccount.workspaceId.toString() !== workspaceId
    ) {
      throw new Error(`Virtual Account ${accountId} not found`);
    }
    return DatabaseMappers.mapDatabaseAccountToUnifiedVirtualAccount(existingAccount);
  }

  async createVirtualAccount(
    workspaceId: string,
    userId: string,
    data: UnifiedTypes.CreateVirtualAccountInput
  ): Promise<UnifiedTypes.UnifiedVirtualAccount> {
    const existingUser = await IntegrationUserRepo.getIntegrationUserById(new Types.ObjectId(userId));
    if (
      !existingUser ||
      existingUser.workspaceId.toString() !== workspaceId ||
      existingUser.provider !== IntegrationProvider.Brail
    ) {
      throw new Error(`User ${userId} not found`);
    }

    const requestData = BrailMappers.mapToBrailVirtualAccount(data);
    const response = await this.brail.BrailRequests.createVirtualAccount(requestData);

    const databaseAccountData = BrailMappers.mapBrailToDatabaseVirtualAccount(
      response,
      existingUser.workspaceId,
      existingUser._id
    );
    const createdAccount = await IntegrationAccountRepo.createIntegrationAccount(databaseAccountData);
    return DatabaseMappers.mapDatabaseAccountToUnifiedVirtualAccount(createdAccount);
  }

  async updateVirtualAccount(
    workspaceId: string,
    accountId: string,
    data: Partial<UnifiedTypes.UnifiedVirtualAccount>
  ): Promise<UnifiedTypes.UnifiedVirtualAccount> {
    throw new Error('Brails does not provide Virtual Account update functionality');
  }

  async deactivateVirtualAccount(workspaceId: string, accountId: string): Promise<void> {
    throw new Error('Brails does not provide Virtual Account deactivation and reactivation functionality');
  }

  async reactivateVirtualAccount(workspaceId: string, accountId: string): Promise<void> {
    throw new Error('Brails does not provide Virtual Account deactivation and reactivation functionality');
  }

  async getAllVirtualAccountTransactions(
    workspaceId: string,
    data: UnifiedTypes.ListVirtualAccountTransactionsRequestData
  ): Promise<UnifiedTypes.UnifiedVirtualAccountTransaction[]> {
    const filter = DatabaseMappers.buildVirtualAccountTransactionsFilter(workspaceId, IntegrationProvider.Brail, data);

    const options = {
      limit: data.limit || data.per_page || data.take || 100,
      skip: data.skip || ((data.page || 1) - 1) * (data.per_page || data.take || 100),
      sort: data.order === 'asc' ? { createdAt: 1 } : { createdAt: -1 }
    };

    const transactions = await IntegrationTransactionRepo.getAllIntegrationTransactions(filter, options);

    return transactions.map((txn) => DatabaseMappers.mapDatabaseTransactionToUnifiedVirtualAccountTransaction(txn));
  }

  // Cards

  async createCard(workspaceId: string, userId: string, data: UnifiedTypes.CreateCardInput): Promise<UnifiedTypes.UnifiedCard> {
    const existingUser = await IntegrationUserRepo.getIntegrationUserById(new Types.ObjectId(userId));
    if (
      !existingUser ||
      existingUser.workspaceId.toString() !== workspaceId ||
      existingUser.provider !== IntegrationProvider.Brail
    ) {
      throw new Error(`User ${userId} not found`);
    }
    const requestData = BrailMappers.mapToBrailCard(data);
    const response = await this.brail.BrailRequests.createCard(requestData);

    // Fetch full card details after creation
    const cardDetails = await this.brail.BrailRequests.fetchCard(response.data.id);

    const databaseCardData = BrailMappers.mapBrailToDatabaseCard(cardDetails.data, existingUser.workspaceId, existingUser._id);
    const createdCard = await IntegrationCardRepo.createIntegrationCard(databaseCardData);
    return DatabaseMappers.mapDatabaseCardToUnified(createdCard);
  }

  async getCard(workspaceId: string, cardId: string): Promise<UnifiedTypes.UnifiedCard> {
    const existingCard = await IntegrationCardRepo.getIntegrationCardById(new Types.ObjectId(cardId));
    if (
      !existingCard ||
      existingCard.provider !== IntegrationProvider.Brail ||
      existingCard.workspaceId.toString() !== workspaceId
    ) {
      throw new Error(`Card ${cardId} not found`);
    }
    return DatabaseMappers.mapDatabaseCardToUnified(existingCard);
  }

  async listCards(workspaceId: string, filters?: UnifiedTypes.ListCardsRequestData): Promise<UnifiedTypes.UnifiedCard[]> {
    const filter = DatabaseMappers.buildCardFilter(workspaceId, IntegrationProvider.Brail, filters);

    const cards = await IntegrationCardRepo.getAllIntegrationCards(filter, {
      limit: filters?.per_page || 100,
      skip: filters?.page ? (filters.page - 1) * (filters.per_page || 100) : 0,
      sort: { createdAt: -1 }
    });

    return cards.map((card) => DatabaseMappers.mapDatabaseCardToUnified(card));
  }

  async fundCard(workspaceId: string, data: UnifiedTypes.FundCardInput): Promise<UnifiedTypes.UnifiedTransaction> {
    const existingCard = await IntegrationCardRepo.getIntegrationCardById(new Types.ObjectId(data.cardId));
    if (
      !existingCard ||
      existingCard.workspaceId.toString() !== workspaceId ||
      existingCard.provider !== IntegrationProvider.Brail
    ) {
      throw new Error(`Card ${data.cardId} not found`);
    }

    const session = await mongoose.startSession();
    session.startTransaction();
    try {
      const requestData = BrailMappers.mapToBrailFundCard(data, existingCard.providerCardId);

      const response = await this.brail.BrailRequests.topUpCard(requestData);

      const existingTxn = await IntegrationTransactionRepo.getIntegrationTransactionByProvider(
        existingCard.workspaceId,
        IntegrationProvider.Brail,
        response.data.id,
        session
      );

      const cardUpdatePayload = BrailMappers.mapBrailFundResponseToCardUpdate(response.data, existingCard);

      if (cardUpdatePayload.balance) {
        // Ensure balance fields are valid numbers
        const bal = cardUpdatePayload.balance;
        if (typeof bal.current !== 'number' || Number.isNaN(bal.current)) delete cardUpdatePayload.balance;
      }

      await IntegrationCardRepo.updateIntegrationCard(existingCard._id, cardUpdatePayload, session);

      let resultingTxn: any = existingTxn || null;
      if (!existingTxn) {
        const txnPayload = BrailMappers.mapBrailFundResponseToTransactionPayload(response.data, existingCard, data);

        resultingTxn = await IntegrationTransactionRepo.createIntegrationTransaction(txnPayload, session);
      }

      await session.commitTransaction();

      // Ensure we have a txn to return — try fetching without session as fallback
      if (!resultingTxn) {
        resultingTxn = await IntegrationTransactionRepo.getIntegrationTransactionByProvider(
          existingCard.workspaceId,
          IntegrationProvider.Brail,
          response.data.id
        );
      }

      if (!resultingTxn) {
        // Last resort: return updated card mapped to unified card
        const finalCard = await IntegrationCardRepo.getIntegrationCardById(existingCard._id);
        if (!finalCard) {
          throw new Error('Failed to retrieve updated card after top-up');
        }
        return DatabaseMappers.mapDatabaseCardToUnified(finalCard) as any;
      }

      return DatabaseMappers.mapDatabaseTransactionToUnified(resultingTxn as any) as any;
    } catch (error) {
      await session.abortTransaction();
      throw error;
    } finally {
      session.endSession();
    }
  }

  async withdrawFromCard(
    workspaceId: string,
    data: UnifiedTypes.WithdrawFromCardInput
  ): Promise<UnifiedTypes.UnifiedTransaction> {
    const existingCard = await IntegrationCardRepo.getIntegrationCardById(new Types.ObjectId(data.cardId));
    if (
      !existingCard ||
      existingCard.workspaceId.toString() !== workspaceId ||
      existingCard.provider !== IntegrationProvider.Brail
    ) {
      throw new Error(`Card ${data.cardId} not found`);
    }

    const requestData = BrailMappers.mapToBrailWithdrawFromCard(data, existingCard.providerCardId);

    const session = await mongoose.startSession();
    session.startTransaction();
    try {
      const response = await this.brail.BrailRequests.withdrawFromCard(requestData);

      const existingTxn = await IntegrationTransactionRepo.getIntegrationTransactionByProvider(
        existingCard.workspaceId,
        IntegrationProvider.Brail,
        response.data.id,
        session
      );

      const cardUpdatePayload = BrailMappers.mapBrailWithdrawResponseToCardUpdate(response.data, existingCard);

      if (cardUpdatePayload.balance) {
        // Ensure balance fields are valid numbers
        const bal = cardUpdatePayload.balance;
        if (typeof bal.current !== 'number' || Number.isNaN(bal.current)) delete cardUpdatePayload.balance;
      }

      await IntegrationCardRepo.updateIntegrationCard(existingCard._id, cardUpdatePayload, session);

      let resultingTxn: any = existingTxn || null;

      if (!existingTxn) {
        const txnPayload = BrailMappers.mapBrailWithdrawResponseToTransactionPayload(response.data, existingCard, data);

        resultingTxn = await IntegrationTransactionRepo.createIntegrationTransaction(txnPayload, session);
      }

      await session.commitTransaction();

      if (!resultingTxn) {
        resultingTxn = await IntegrationTransactionRepo.getIntegrationTransactionByProvider(
          existingCard.workspaceId,
          IntegrationProvider.Brail,
          response.data.id
        );
      }

      if (!resultingTxn) {
        const finalCard = await IntegrationCardRepo.getIntegrationCardById(existingCard._id);
        if (!finalCard) {
          throw new Error('Failed to retrieve updated card');
        }
        return DatabaseMappers.mapDatabaseCardToUnified(finalCard) as any;
      }

      return DatabaseMappers.mapDatabaseTransactionToUnified(resultingTxn as any) as any;
    } catch (error) {
      await session.abortTransaction();
      throw error;
    } finally {
      session.endSession();
    }
  }

  async freezeCard(cardId: string): Promise<UnifiedTypes.UnifiedCard> {
    const existingCard = await IntegrationCardRepo.getIntegrationCardById(new Types.ObjectId(cardId));
    if (!existingCard || existingCard.provider !== IntegrationProvider.Brail) {
      throw new Error(`Card ${cardId} not found`);
    }

    const response = await this.brail.BrailRequests.freezeCard({ cardId: existingCard.providerCardId });

    const updatedCard = await IntegrationCardRepo.updateIntegrationCard(existingCard._id, {
      status: response.data.status as IntegrationCardStatus
    });

    if (!updatedCard) {
      throw new Error(`Failed to update card ${cardId}`);
    }

    return DatabaseMappers.mapDatabaseCardToUnified(updatedCard);
  }
  async unfreezeCard(cardId: string): Promise<UnifiedTypes.UnifiedCard> {
    return { id: cardId, status: 'active' } as UnifiedTypes.UnifiedCard;
  }
  async updateSecureSettings(
    workspaceId: string,
    cardId: string,
    data: UnifiedTypes.UpdateCardSecureSettingsInput
  ): Promise<UnifiedTypes.UnifiedCard> {
    throw new Error('Brails does not support updating card secure settings');
  }

  async terminateCard(workspaceId: string, cardId: string): Promise<void> {
    const existingCard = await IntegrationCardRepo.getIntegrationCardById(new Types.ObjectId(cardId));
    if (
      !existingCard ||
      existingCard.workspaceId.toString() !== workspaceId ||
      existingCard.provider !== IntegrationProvider.Brail
    ) {
      throw new Error(`Card ${cardId} not found`);
    }

    await this.brail.BrailRequests.terminateCard({ cardId: existingCard.providerCardId });

    await IntegrationCardRepo.deleteIntegrationCard(cardId);
  }
  async listCardUsers(workspaceId: string): Promise<UnifiedTypes.UnifiedCardUser[]> {
    const cardUsers = await IntegrationUserRepo.getAllIntegrationUsers(
      {
        workspaceId,
        provider: IntegrationProvider.Brail,
        userType: IntegrationUserType.CardUser
      },
      {
        limit: 100,
        skip: 0,
        sort: { createdAt: -1 }
      }
    );

    return cardUsers.map((user) => DatabaseMappers.mapDatabaseUserToUnifiedCardUser(user));
  }
  async createAccount(userId: string, data: any): Promise<UnifiedTypes.UnifiedBankAccount> {
    return {
      id: 'acc_' + Date.now(),
      provider: 'brails',
      holderId: userId,
      holderType: 'person',
      accountNumber: data.accountNumber,
      currency: data.currency,
      balance: 0,
      status: 'active',
      createdAt: new Date().toISOString()
    } as UnifiedTypes.UnifiedBankAccount;
  }

  async listAccounts(userId: string): Promise<UnifiedTypes.UnifiedBankAccount[]> {
    return [];
  }

  async deleteAccount(accountId: string): Promise<void> {
    // Brails does not support account deletion
  }

  async registerVirtualCardUser(
    workspaceId: string,
    data: UnifiedTypes.RegisterVirtualCardUserInput
  ): Promise<UnifiedTypes.UnifiedCardUser> {
    // Map the unified input to Brail's format
    const brailData: BrailInterfaces.RegisterVirtualCardUserRequestData = {
      customerEmail: data.customerEmail,
      idNumber: data.idNumber,
      idType: data.idType,
      firstName: data.firstName,
      lastName: data.lastName,
      phoneNumber: data.phoneNumber,
      city: data.city,
      state: data.state,
      zipCode: data.zipCode,
      line1: data.line1,
      houseName: data.houseName,
      bvn: data.bvn,
      userPhoto: data.userPhoto,
      dateOfBirth: data.dateOfBirth
    };

    // Call Brail API
    const response = await this.brail.BrailRequests.registerVirtualCardUser(brailData);

    if (!response.status) {
      throw new Error(`Failed to register virtual card user: ${response.message}`);
    }

    // Save card user to database
    const cardUserData: Partial<IntegrationUserAttributes> = {
      workspaceId: new Types.ObjectId(workspaceId),
      provider: IntegrationProvider.Brail,
      providerUserId: `${data.customerEmail}_${Date.now()}`,
      userType: IntegrationUserType.CardUser,
      email: data.customerEmail,
      firstName: data.firstName,
      lastName: data.lastName,
      phone: data.phoneNumber,
      dateOfBirth: data.dateOfBirth,
      address: {
        line1: data.line1,
        line2: data.houseName,
        city: data.city,
        state: data.state,
        postalCode: data.zipCode,
        zipCode: data.zipCode,
        country: ''
      },
      isActive: true,
      isDeleted: false,
      raw: {
        ...response,
        idNumber: data.idNumber,
        idType: data.idType,
        bvn: data.bvn,
        userPhoto: data.userPhoto,
        houseName: data.houseName
      }
    };

    const createdUser = await IntegrationUserRepo.createIntegrationUser(cardUserData);

    if (!createdUser) {
      throw new Error('Failed to save card user to database');
    }

    return DatabaseMappers.mapDatabaseUserToUnifiedCardUser(createdUser);
  }

  async getCardUser(workspaceId: string, cardUserId: string): Promise<UnifiedTypes.UnifiedCardUser> {
    const cardUser = await IntegrationUserRepo.getIntegrationUserById(new Types.ObjectId(cardUserId));

    if (!cardUser || cardUser.workspaceId.toString() !== workspaceId || cardUser.provider !== IntegrationProvider.Brail) {
      throw new Error(`Card user ${cardUserId} not found`);
    }

    return DatabaseMappers.mapDatabaseUserToUnifiedCardUser(cardUser);
  }

  async retrieveWalletBalance(
    workspaceId: string,
    userId: string,
    chain?: string,
    currency?: string
  ): Promise<UnifiedTypes.UnifiedWalletBalance> {
    throw new Error('Brails does not support wallet balance retrieval');
  }

  async listExternalWallets(
    workspaceId: string,
    userId: string,
    filters?: UnifiedTypes.ListExternalWalletsRequestData
  ): Promise<UnifiedTypes.UnifiedExternalWallet[]> {
    throw new Error('Brails does not support external wallets');
  }

  async retrieveExternalWallet(
    workspaceId: string,
    userId: string,
    externalWalletId: string
  ): Promise<UnifiedTypes.UnifiedExternalWallet> {
    throw new Error('Brails does not support external wallets');
  }

  async addWallets(workspaceId: string, userId: string, chains: string[]): Promise<UnifiedTypes.UnifiedUser> {
    throw new Error('Brails does not support adding wallets');
  }

  async createExternalWallet(
    workspaceId: string,
    userId: string,
    data: { address: string; chain: string; name: string; referenceId: string }
  ): Promise<UnifiedTypes.UnifiedExternalWallet> {
    throw new Error('Brails does not support creating external wallets');
  }

  async listWalletDeposits(
    workspaceId: string,
    userId: string,
    filters: UnifiedTypes.ListWalletDepositsRequestData
  ): Promise<UnifiedTypes.UnifiedWalletDeposit[]> {
    throw new Error('Brails does not support wallet deposits');
  }

  async retrieveWalletDeposit(
    workspaceId: string,
    userId: string,
    depositId: string
  ): Promise<UnifiedTypes.UnifiedWalletDeposit> {
    throw new Error('Brails does not support wallet deposits');
  }

  async listWalletAccounts(
    workspaceId: string,
    filters?: UnifiedTypes.ListWalletAccountsRequestData
  ): Promise<UnifiedTypes.UnifiedWalletAccount[]> {
    throw new Error('Brails does not support Graph wallet accounts');
  }

  async fetchDeposit(workspaceId: string, depositId: string): Promise<UnifiedTypes.UnifiedDeposit> {
    throw new Error('Brails does not support Graph deposits');
  }

  async listDeposits(
    workspaceId: string,
    filters?: UnifiedTypes.ListDepositsRequestData
  ): Promise<UnifiedTypes.UnifiedDeposit[]> {
    throw new Error('Brails does not support Graph deposits');
  }

  async mockDeposit(workspaceId: string, data: UnifiedTypes.MockDepositInput): Promise<string> {
    throw new Error('Brails does not support Graph mock deposits');
  }

  async fetchWalletAccount(workspaceId: string, accountId: string): Promise<UnifiedTypes.UnifiedWalletAccount> {
    throw new Error('Brails does not support Graph wallet accounts');
  }

  async getWallets(workspaceId: string): Promise<any> {
    const response = await this.brail.BrailRequests.getWallets();
    return response;
  }

  async initializeCollection(workspaceId: string, data: BrailInterfaces.InitializeCollectionRequestData): Promise<any> {
    const response = await this.brail.BrailRequests.initializeCollection(data);
    return response;
  }

  async getAllTransactions(
    workspaceId: string,
    filters?: UnifiedTypes.ListTransactionsRequestData
  ): Promise<UnifiedTypes.UnifiedTransaction[]> {
    const workspaceObjectId = new Types.ObjectId(workspaceId);

    // Build database filter
    const dbFilter: any = {
      workspaceId: workspaceObjectId,
      provider: IntegrationProvider.Brail
    };

    // Apply transaction category filter
    if (filters?.transactionCategory && filters.transactionCategory !== 'all') {
      dbFilter.category = filters.transactionCategory;
    }

    // Apply additional filters
    if (filters?.status) dbFilter.status = filters.status;
    if (filters?.currency) dbFilter.currency = filters.currency;
    if (filters?.transactionType) dbFilter.type = filters.transactionType;
    if (filters?.cardId) dbFilter['cardDetails.cardId'] = filters.cardId;

    // Apply date filters
    if (filters?.createdAfter || filters?.from) {
      dbFilter.createdAt = { ...dbFilter.createdAt, $gte: new Date(filters.createdAfter || filters.from!) };
    }
    if (filters?.createdBefore || filters?.to) {
      dbFilter.createdAt = { ...dbFilter.createdAt, $lte: new Date(filters.createdBefore || filters.to!) };
    }

    // Fetch from database
    const dbTransactions = await IntegrationTransactionRepo.getAllIntegrationTransactions(dbFilter, {
      limit: filters?.limit || filters?.perPage || 100,
      skip: filters?.skip || ((filters?.page || 1) - 1) * (filters?.perPage || 100)
    });

    // Map to unified format
    return dbTransactions.map((tx) => BrailMappers.mapDatabaseTransactionToUnified(tx));
  }

  async getTransaction(workspaceId: string, transactionId: string): Promise<UnifiedTypes.UnifiedTransaction> {
    const workspaceObjectId = new Types.ObjectId(workspaceId);

    // Fetch directly from database
    const dbTransaction = await IntegrationTransactionRepo.getIntegrationTransactionByProvider(
      workspaceObjectId,
      IntegrationProvider.Brail,
      transactionId
    );

    if (!dbTransaction) {
      throw new Error(`Transaction ${transactionId} not found`);
    }

    return BrailMappers.mapDatabaseTransactionToUnified(dbTransaction);
  }

  async createCryptoTransfer(
    workspaceId: string,
    data: UnifiedTypes.CreateCryptoTransferInput
  ): Promise<UnifiedTypes.UnifiedTransaction> {
    throw new Error('Brail does not support crypto transfers');
  }

  async createBatchCryptoTransfer(
    workspaceId: string,
    data: UnifiedTypes.CreateBatchCryptoTransferInput
  ): Promise<UnifiedTypes.UnifiedTransaction> {
    throw new Error('Brail does not support batch crypto transfers');
  }

  // BRIDGING REQUESTS
  async listBridgingRequests(
    workspaceId: string,
    filters?: UnifiedTypes.ListBridgingRequestsRequestData
  ): Promise<UnifiedTypes.UnifiedBridgingRequest[]> {
    throw new Error('Brail does not support bridging requests');
  }

  async retrieveBridgingRequest(workspaceId: string, transferId: string): Promise<UnifiedTypes.UnifiedBridgingRequest> {
    throw new Error('Brail does not support bridging requests');
  }

  async createBridgingRequest(
    workspaceId: string,
    data: UnifiedTypes.CreateBridgingRequestInput
  ): Promise<UnifiedTypes.UnifiedBridgingRequest> {
    throw new Error('Brail does not support bridging requests');
  }

  async acceptBridgingRequest(workspaceId: string, transferId: string): Promise<UnifiedTypes.UnifiedBridgingRequest> {
    throw new Error('Brail does not support bridging requests');
  }

  // SWAPS
  async listSwaps(workspaceId: string, filters?: UnifiedTypes.ListSwapsRequestData): Promise<UnifiedTypes.UnifiedSwap[]> {
    const query: any = {
      workspaceId: new Types.ObjectId(workspaceId),
      provider: IntegrationProvider.Brail,
      transactionCategory: IntegrationTransactionCategory.Swap
    };

    if (filters?.status) query.status = filters.status;
    if (filters?.sourceCurrency) query.sourceCurrency = filters.sourceCurrency;
    if (filters?.targetCurrency) query.destinationCurrency = filters.targetCurrency;
    if (filters?.from || filters?.createdAfter || filters?.to || filters?.createdBefore) {
      query.createdAt = {};
      if (filters.from || filters.createdAfter) query.createdAt.$gte = new Date(filters.from || filters.createdAfter!);
      if (filters.to || filters.createdBefore) query.createdAt.$lte = new Date(filters.to || filters.createdBefore!);
    }

    const page = filters?.page || 1;
    const limit = filters?.limit || filters?.perPage || 20;
    const skip = filters?.skip || (page - 1) * limit;

    const transactions = await IntegrationTransactionRepo.getAllIntegrationTransactions(query, { limit, skip });
    return transactions.map(BrailMappers.mapDatabaseSwapToUnified);
  }

  async retrieveSwap(workspaceId: string, swapId: string): Promise<UnifiedTypes.UnifiedSwap> {
    const transaction = await IntegrationTransactionRepo.getOneIntegrationTransaction({
      workspaceId: new Types.ObjectId(workspaceId),
      provider: IntegrationProvider.Brail,
      providerTransactionId: swapId,
      transactionCategory: IntegrationTransactionCategory.Swap
    });

    if (!transaction) {
      throw new Error(`Swap ${swapId} not found`);
    }

    return BrailMappers.mapDatabaseSwapToUnified(transaction);
  }

  async createSwap(workspaceId: string, data: UnifiedTypes.CreateSwapInput): Promise<UnifiedTypes.UnifiedSwap> {
    throw new Error('Brail uses initializeSwap instead of createSwap');
  }

  async acceptSwap(workspaceId: string, swapId: string): Promise<UnifiedTypes.UnifiedSwap> {
    throw new Error('Brail uses finalizeSwap instead of acceptSwap');
  }

  async initializeSwap(workspaceId: string, data: UnifiedTypes.InitializeSwapInput): Promise<UnifiedTypes.UnifiedSwap> {
    const brailData: BrailInterfaces.InitializeSwapRequestData = {
      sourceCurrency: data.sourceCurrency,
      amount: data.amount,
      targetCurrency: data.targetCurrency
    };

    const response = await this.brail.BrailRequests.initializeSwap(brailData);
    const unifiedResponse = BrailMappers.mapBrailSwapToUnified(response);
    const databaseData = BrailMappers.mapBrailSwapToDatabase(response, new Types.ObjectId(workspaceId));

    await IntegrationTransactionRepo.createIntegrationTransaction(databaseData as any);
    return unifiedResponse;
  }

  async finalizeSwap(workspaceId: string, swapId: string): Promise<UnifiedTypes.UnifiedSwap> {
    const response = await this.brail.BrailRequests.finalizeSwap(swapId);
    const unifiedResponse = BrailMappers.mapBrailSwapToUnified(response);
    const databaseData = BrailMappers.mapBrailSwapToDatabase(response, new Types.ObjectId(workspaceId));

    const existingTransaction = await IntegrationTransactionRepo.getOneIntegrationTransaction({
      providerTransactionId: swapId,
      workspaceId: new Types.ObjectId(workspaceId)
    });

    if (existingTransaction) {
      await IntegrationTransactionRepo.updateIntegrationTransaction(existingTransaction._id, databaseData);
    }

    return unifiedResponse;
  }

  // ==================== PAYOUT METHODS ====================

  async addBeneficiary(data: UnifiedTypes.CreateBeneficiaryInput): Promise<UnifiedTypes.UnifiedBeneficiary> {
    const brailData = BrailMappers.mapToBrailBeneficiary(data);
    const response = await this.brail.BrailRequests.addBeneficiary(brailData);
    return BrailMappers.mapBrailBeneficiaryToUnified(response.data);
  }

  async getBeneficiary(beneficiaryId: string): Promise<UnifiedTypes.UnifiedBeneficiary> {
    const response = await this.brail.BrailRequests.getBeneficiary(beneficiaryId);
    return BrailMappers.mapBrailBeneficiaryToUnified(response.data);
  }

  async listBeneficiaries(): Promise<UnifiedTypes.UnifiedBeneficiary[]> {
    const response = await this.brail.BrailRequests.listBeneficiary();
    const beneficiaries = response.data || [];
    return Array.isArray(beneficiaries) ? beneficiaries.map(BrailMappers.mapBrailBeneficiaryToUnified) : [];
  }

  async listSupportedBanks(country: string, currency: string): Promise<UnifiedTypes.UnifiedSupportedBank[]> {
    const response = await this.brail.BrailRequests.listSupportedBanks(country, currency);
    return response.data.map(BrailMappers.mapBrailSupportedBankToUnified);
  }

  async createPayout(
    workspaceId: string,
    integrationUserId: string,
    data: UnifiedTypes.CreatePayoutInput
  ): Promise<UnifiedTypes.UnifiedPayout> {
    const brailData = BrailMappers.mapToBrailPayout(data);
    const response = await this.brail.BrailRequests.initiatePayout(brailData);
    const unifiedResponse = BrailMappers.mapBrailInitiatePayoutToUnified(response);

    // Save to database
    if (integrationUserId) {
      const databaseData = BrailMappers.mapBrailPayoutToDatabaseTransaction(
        response,
        new Types.ObjectId(workspaceId),
        new Types.ObjectId(integrationUserId)
      );
      await IntegrationTransactionRepo.createIntegrationTransaction(databaseData as any);
    }

    return unifiedResponse;
  }

  async finalizePayout(workspaceId: string, transactionId: string): Promise<UnifiedTypes.UnifiedPayout> {
    const response = await this.brail.BrailRequests.finalizePayout(transactionId);
    const unifiedResponse = BrailMappers.mapBrailFinalizePayoutToUnified(response);

    // Update database
    const existingTransaction = await IntegrationTransactionRepo.getOneIntegrationTransaction({
      providerTransactionId: transactionId,
      workspaceId: new Types.ObjectId(workspaceId)
    });

    if (existingTransaction && existingTransaction.integrationUserId) {
      const databaseData = BrailMappers.mapBrailPayoutToDatabaseTransaction(
        response,
        new Types.ObjectId(workspaceId),
        existingTransaction.integrationUserId
      );
      await IntegrationTransactionRepo.updateIntegrationTransaction(existingTransaction._id, databaseData);
    }

    return unifiedResponse;
  }

  async attachPayoutDocument(payoutId: string, fileBuffer: Buffer, fileName: string, name: string, type: string): Promise<void> {
    await this.brail.BrailRequests.attachPayoutDocument(payoutId, fileBuffer, fileName, name, type);
  }

  async fetchPayout(workspaceId: string, transactionId: string): Promise<UnifiedTypes.UnifiedPayout> {
    const response = await this.brail.BrailRequests.getTransaction(transactionId);

    // Map Brail transaction to unified payout
    return {
      id: response.data.id,
      provider: IntegrationProvider.Brail,
      amount: typeof response.data.amount === 'string' ? parseFloat(response.data.amount) : response.data.amount,
      currency: response.data.currency,
      status: response.data.status as any,
      reference: response.data.reference,
      description: response.data.description,
      raw: response,
      createdAt: response.data.createdAt,
      updatedAt: response.data.updatedAt
    };
  }

  async listPayouts(workspaceId: string, filters?: UnifiedTypes.ListPayoutsRequestData): Promise<UnifiedTypes.UnifiedPayout[]> {
    // Fetch from database for consistent filtering
    const dbFilter = DatabaseMappers.buildPayoutFilter(workspaceId, IntegrationProvider.Brail, filters);
    const transactions = await IntegrationTransactionRepo.getAllIntegrationTransactions(dbFilter, {
      limit: filters?.limit || filters?.perPage || 100,
      skip: filters?.skip || ((filters?.page || 1) - 1) * (filters?.perPage || 100)
    });

    return transactions.map(DatabaseMappers.mapDatabaseTransactionToUnifiedPayout);
  }

  async getAllExchangeRates(workspaceId: string): Promise<UnifiedTypes.UnifiedExchangeRates> {
    const response = await this.brail.BrailRequests.getAllExchangeRates();
    const exchangeRates: UnifiedTypes.UnifiedExchangeRates = {};

    Object.entries(response.data).forEach(([currency, rateData]: [string, any]) => {
      exchangeRates[currency] = BrailMappers.mapBrailExchangeRateToUnified(currency, rateData);
    });

    return exchangeRates;
  }

  async getExchangeRateByCurrency(
    workspaceId: string,
    fromCurrency: string,
    toCurrency: string
  ): Promise<UnifiedTypes.UnifiedOfframpRate> {
    const response = await this.brail.BrailRequests.getExchangeRateByCurrency(fromCurrency);
    return BrailMappers.mapBrailExchangeRateToUnified(fromCurrency, response.data);
  }

  // Brail doesn't have separate payout destinations - uses beneficiaries
  async createPayoutDestination(
    workspaceId: string,
    integrationUserId: string,
    data: UnifiedTypes.CreatePayoutDestinationInput
  ): Promise<UnifiedTypes.UnifiedPayoutDestination> {
    throw new Error('Brail uses beneficiaries instead of payout destinations. Use addBeneficiary instead.');
  }

  async listPayoutDestinations(workspaceId: string, userId?: string): Promise<UnifiedTypes.UnifiedPayoutDestination[]> {
    throw new Error('Brail uses beneficiaries instead of payout destinations. Use listBeneficiaries instead.');
  }

  async fetchPayoutDestination(workspaceId: string, destinationId: string): Promise<UnifiedTypes.UnifiedPayoutDestination> {
    throw new Error('Brail uses beneficiaries instead of payout destinations. Use getBeneficiary instead.');
  }

  // Brail doesn't have offramp endpoints - these delegate to payout methods
  async listOfframps(workspaceId: string, filters?: UnifiedTypes.ListPayoutsRequestData): Promise<UnifiedTypes.UnifiedPayout[]> {
    return this.listPayouts(workspaceId, filters);
  }

  async retrieveOfframp(workspaceId: string, transferId: string): Promise<UnifiedTypes.UnifiedPayout> {
    return this.fetchPayout(workspaceId, transferId);
  }

  async retrieveOfframpRate(data: UnifiedTypes.RetrieveOfframpRateInput): Promise<UnifiedTypes.UnifiedOfframpRate> {
    return this.getExchangeRateByCurrency(data.workspaceId, data.fromCurrency, data.toCurrency);
  }

  async createOfframp(
    workspaceId: string,
    integrationUserId: string,
    data: UnifiedTypes.CreatePayoutInput
  ): Promise<UnifiedTypes.UnifiedPayout> {
    return this.createPayout(workspaceId, integrationUserId, data);
  }

  async acceptOfframpQuote(workspaceId: string, transferId: string): Promise<UnifiedTypes.UnifiedPayout> {
    return this.finalizePayout(workspaceId, transferId);
  }

  async addDocument(entityId: string, data: any): Promise<UnifiedTypes.UnifiedDocument> {
    throw new Error('Brails does not support document uploads');
  }

  async getDocument(documentId: string): Promise<UnifiedTypes.UnifiedDocument> {
    throw new Error('Brails does not support documents');
  }

  async listDocuments(entityId: string): Promise<UnifiedTypes.UnifiedDocument[]> {
    return [];
  }

  // ==================== HiFi Bridge Specific Methods ====================

  async listPendingTransferApprovals(
    workspaceId: string,
    filters?: HifiBridgeInterfaces.ListPendingTransferApprovalsRequestData
  ): Promise<HifiBridgeInterfaces.ListPendingTransferApprovalsResponseData> {
    throw new NotImplementedError('Brails does not support transfer approval functionality');
  }

  async getTransferApproval(
    workspaceId: string,
    transferId: string
  ): Promise<HifiBridgeInterfaces.GetTransferApprovalResponseData> {
    throw new NotImplementedError('Brails does not support transfer approval functionality');
  }

  async approveTransfer(
    workspaceId: string,
    transferId: string,
    data: HifiBridgeInterfaces.ApproveTransferRequestData
  ): Promise<HifiBridgeInterfaces.ApproveTransferResponseData> {
    throw new NotImplementedError('Brails does not support transfer approval functionality');
  }

  async rejectTransfer(
    workspaceId: string,
    transferId: string,
    data: HifiBridgeInterfaces.RejectTransferRequestData
  ): Promise<HifiBridgeInterfaces.RejectTransferResponseData> {
    throw new NotImplementedError('Brails does not support transfer approval functionality');
  }

  async listSettlementRules(
    workspaceId: string,
    filters?: HifiBridgeInterfaces.ListSettlementRulesRequestData
  ): Promise<HifiBridgeInterfaces.ListSettlementRulesResponseData> {
    throw new NotImplementedError('Brails does not support settlement rule functionality');
  }

  async retrieveSettlementRule(workspaceId: string, ruleId: string): Promise<HifiBridgeInterfaces.SettlementRuleResponse> {
    throw new NotImplementedError('Brails does not support settlement rule functionality');
  }

  async createSettlementRule(
    workspaceId: string,
    data: HifiBridgeInterfaces.CreateSettlementRuleRequestData
  ): Promise<HifiBridgeInterfaces.SettlementRuleResponse> {
    throw new NotImplementedError('Brails does not support settlement rule functionality');
  }

  async updateSettlementRule(
    workspaceId: string,
    ruleId: string,
    data: HifiBridgeInterfaces.UpdateSettlementRuleRequestData
  ): Promise<HifiBridgeInterfaces.SettlementRuleResponse> {
    throw new NotImplementedError('Brails does not support settlement rule functionality');
  }

  async applySettlementRule(
    workspaceId: string,
    userId: string,
    accountId: string,
    ruleId: string
  ): Promise<HifiBridgeInterfaces.ApplySettlementRuleResponseData> {
    throw new NotImplementedError('Brails does not support settlement rule functionality');
  }

  async deleteSettlementRule(
    workspaceId: string,
    ruleId: string
  ): Promise<HifiBridgeInterfaces.DeleteSettlementRuleResponseData> {
    throw new NotImplementedError('Brails does not support settlement rule functionality');
  }

  async removeSettlementRule(
    workspaceId: string,
    userId: string,
    accountId: string
  ): Promise<HifiBridgeInterfaces.ApplySettlementRuleResponseData> {
    throw new NotImplementedError('Brails does not support settlement rule functionality');
  }

  // ==================== HiFi Bridge UNIQUE Methods ====================

  async uploadFile(file: File): Promise<HifiBridgeInterfaces.FileUploadResult> {
    throw new NotImplementedError('Brails does not support file upload functionality');
  }

  async generateTosLink(data: HifiBridgeInterfaces.ToSLink): Promise<HifiBridgeInterfaces.ToSLinkObject> {
    throw new NotImplementedError('Brails does not support ToS link generation functionality');
  }

  async retrieveTosLinkStatus(signedAgreementId: string): Promise<HifiBridgeInterfaces.ToSLinkRecordStatusObject> {
    throw new NotImplementedError('Brails does not support ToS link status retrieval functionality');
  }

  // ==================== Graph UNIQUE Methods ====================

  async listBanks(): Promise<GraphInterfaces.ListBanksResponseData> {
    throw new NotImplementedError('Brails does not support bank listing functionality');
  }

  async createConversion(
    data: GraphInterfaces.CreateConversionRequestData
  ): Promise<GraphInterfaces.CreateConversionResponseData> {
    throw new NotImplementedError('Brails does not support currency conversion functionality');
  }

  async fetchConversion(conversionId: string): Promise<GraphInterfaces.FetchConversionResponseData> {
    throw new NotImplementedError('Brails does not support currency conversion functionality');
  }

  // ==================== Address Methods ====================

  async createAddress(workspaceId: string, data: any): Promise<any> {
    throw new NotImplementedError('Brails does not support address creation functionality');
  }

  async fetchAddress(workspaceId: string, addressId: string): Promise<any> {
    throw new NotImplementedError('Brails does not support address retrieval functionality');
  }

  async listAddresses(workspaceId: string, filters?: any): Promise<any> {
    throw new NotImplementedError('Brails does not support address listing functionality');
  }
}

// Main Unified Class
// export class UnifiedBankingAPI {
//   private adapters: Map<UnifiedTypes.ProviderType, IProviderAdapter> = new Map();
//   private activeProvider: UnifiedTypes.ProviderType = UnifiedTypes.ProviderType.HifiBridge;

//   constructor() {}

//   registerProvider(credentials: UnifiedTypes.ProviderCredentials): void {
//     const { provider } = credentials;

//     let adapter: IProviderAdapter;
//     switch (provider) {
//       case 'hifibridge':
//         adapter = new HifiBridgeAdapter();
//         break;
//       case 'graph':
//         adapter = new GraphAdapter();
//         break;
//       case 'brails':
//         adapter = new BrailsAdapter();
//         break;
//       default:
//         throw new Error(`Unknown provider: ${provider}`);
//     }

//     this.adapters.set(provider as UnifiedTypes.ProviderType, adapter);
//   }

//   setActiveProvider(provider: string): void {
//     const providerKey = provider as UnifiedTypes.ProviderType;
//     if (!this.adapters.has(providerKey)) {
//       throw new Error(`Provider ${provider} not registered`);
//     }
//     this.activeProvider = providerKey;
//   }

//   getActiveAdapter(): IProviderAdapter {
//     const adapter = this.adapters.get(this.activeProvider);
//     if (!adapter) {
//       throw new Error(`No adapter for provider: ${this.activeProvider}`);
//     }
//     return adapter;
//   }

//   // User Management
//   // async createUser(data: any): Promise<UnifiedTypes.CreateUserResponse | UnifiedTypes.CreateBusinessResponse> {
//   //   return this.getActiveAdapter().createUser(data);
//   // }

//   async getUser(userId: string): Promise<UnifiedTypes.UnifiedUser> {
//     return this.getActiveAdapter().getUser(userId, ''); // workspaceId should be provided appropriately
//   }

//   async listUsers(filters?: any): Promise<UnifiedTypes.UnifiedUser[]> {
//     return this.getActiveAdapter().listUsers(filters);
//   }

//   async updateUser(userId: string, data: any): Promise<UnifiedTypes.UnifiedUser> {
//     return this.getActiveAdapter().updateUser('', userId, data);
//   }

//   // Account Management
//   async createAccount(userId: string, data: any): Promise<UnifiedTypes.UnifiedAccount> {
//     return this.getActiveAdapter().createAccount(userId, data);
//   }

//   async getAccount(accountId: string): Promise<UnifiedTypes.UnifiedAccount> {
//     return this.getActiveAdapter().getAccount(accountId);
//   }

//   async listAccounts(userId: string): Promise<UnifiedTypes.UnifiedAccount[]> {
//     return this.getActiveAdapter().listAccounts(userId);
//   }

//   async deleteAccount(accountId: string): Promise<void> {
//     return this.getActiveAdapter().deleteAccount(accountId);
//   }

//   // Card Management
//   async createCard(userId: string, data: any): Promise<UnifiedTypes.UnifiedCard> {
//     return this.getActiveAdapter().createCard(userId, data);
//   }

//   async getCard(cardId: string): Promise<UnifiedTypes.UnifiedCard> {
//     return this.getActiveAdapter().getCard(cardId);
//   }

//   async listCards(userId: string): Promise<UnifiedTypes.UnifiedCard[]> {
//     return this.getActiveAdapter().listCards(userId);
//   }

//   async freezeCard(cardId: string): Promise<UnifiedTypes.UnifiedCard> {
//     return this.getActiveAdapter().freezeCard(cardId);
//   }

//   async unfreezeCard(cardId: string): Promise<UnifiedTypes.UnifiedCard> {
//     return this.getActiveAdapter().unfreezeCard(cardId);
//   }

//   async terminateCard(cardId: string): Promise<void> {
//     return this.getActiveAdapter().terminateCard(cardId);
//   }

//   // Transaction Management
//   async addTransaction(data: any): Promise<UnifiedTypes.UnifiedTransaction> {
//     return this.getActiveAdapter().addTransaction(data);
//   }

//   async getTransaction(transactionId: string): Promise<UnifiedTypes.UnifiedTransaction> {
//     return this.getActiveAdapter().getTransaction(transactionId);
//   }

//   async listTransactions(filters?: any): Promise<UnifiedTypes.UnifiedTransaction[]> {
//     return this.getActiveAdapter().listTransactions(filters);
//   }

//   // Beneficiary Management
//   async addBeneficiary(data: any): Promise<UnifiedTypes.UnifiedBeneficiary> {
//     return this.getActiveAdapter().addBeneficiary(data);
//   }

//   async getBeneficiary(beneficiaryId: string): Promise<UnifiedTypes.UnifiedBeneficiary> {
//     return this.getActiveAdapter().getBeneficiary(beneficiaryId);
//   }

//   async listBeneficiaries(): Promise<UnifiedTypes.UnifiedBeneficiary[]> {
//     return this.getActiveAdapter().listBeneficiaries();
//   }

//   // Document Management
//   async addDocument(entityId: string, data: any): Promise<UnifiedTypes.UnifiedDocument> {
//     return this.getActiveAdapter().addDocument(entityId, data);
//   }

//   async getDocument(documentId: string): Promise<UnifiedTypes.UnifiedDocument> {
//     return this.getActiveAdapter().getDocument(documentId);
//   }

//   async listDocuments(entityId: string): Promise<UnifiedTypes.UnifiedDocument[]> {
//     return this.getActiveAdapter().listDocuments(entityId);
//   }
// }

// // Usage Example
// async function exampleUsage() {
//   const api = new UnifiedBankingAPI();

//   // Register providers
//   api.registerProvider({
//     provider: 'hifibridge',
//     baseUrl: 'https://api.hifibridge.com',
//     apiKey: 'hifi_key_xxx'
//   });

//   api.registerProvider({
//     provider: 'graph',
//     baseUrl: 'https://api.usegraph.com',
//     secretKey: 'graph_secret_xxx'
//   });

//   api.registerProvider({
//     provider: 'brails',
//     baseUrl: 'https://api.brails.com',
//     secretKey: 'brails_secret_xxx'
//   });

//   // Use HifiBridge
//   api.setActiveProvider('hifibridge');
//   const user = await api.createUser({
//     firstName: 'John',
//     lastName: 'Doe',
//     email: 'john@example.com',
//     type: 'individual'
//   });
//   console.log('Created user:', user);

//   // Switch to Graph for cards
//   api.setActiveProvider('graph');
//   const card = await api.createCard(user.id, {
//     cardNumber: '4111111111111111',
//     funding_amount: 1000
//   });
//   console.log('Created card:', card);

//   // Switch to Brails
//   api.setActiveProvider('brails');
//   const account = await api.createAccount(user.id, {
//     accountNumber: '1234567890',
//     currency: 'USD'
//   });
//   console.log('Created account:', account);
// }
