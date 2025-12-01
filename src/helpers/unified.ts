import * as UnifiedTypes from '../interfaces/unified';
import HifiBridgeIntegration from '../integrations/hifi-bridge/index';
import GraphIntegration from '../integrations/graph/index';
import * as GraphMappers from './mappers/graph';
import * as HifiBridgeMappers from './mappers/hifi-bridge';
import * as BrailMappers from './mappers/brail';
import BrailIntegration from 'src/integrations/brail';
import * as IntegrationUserRepo from '../database/repositories/integrations/user';
import * as IntegrationKycRepo from '../database/repositories/integrations/kyc';
import * as DatabaseMappers from './mappers/database';
import {
  IntegrationKycLevel,
  IntegrationKycStatus,
  IntegrationProvider,
  IntegrationAccountStatusDetailed,
  IntegrationCardStatus,
  IntegrationUserType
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
import { map } from 'zod';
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
  addTransaction(data: any): Promise<UnifiedTypes.UnifiedTransaction>;
  getTransaction(transactionId: string): Promise<UnifiedTypes.UnifiedTransaction>;
  listTransactions(filters?: any): Promise<UnifiedTypes.UnifiedTransaction[]>;

  addBeneficiary(data: any): Promise<UnifiedTypes.UnifiedBeneficiary>;
  getBeneficiary(beneficiaryId: string): Promise<UnifiedTypes.UnifiedBeneficiary>;
  listBeneficiaries(): Promise<UnifiedTypes.UnifiedBeneficiary[]>;

  addDocument(entityId: string, data: any): Promise<UnifiedTypes.UnifiedDocument>;
  getDocument(documentId: string): Promise<UnifiedTypes.UnifiedDocument>;
  listDocuments(entityId: string): Promise<UnifiedTypes.UnifiedDocument[]>;
}

// HifiBridge Adapter
class HifiBridgeAdapter implements IProviderAdapter {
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
      const createdUser = await IntegrationUserRepo.createIntegrationUser(databaseUser);
      if (!createdUser) {
        throw new Error('Failed to create business user in database');
      }
      const unifiedResponse = HifiBridgeMappers.mapHifiBridgeIndividualToUnifiedResponse(response);
      return unifiedResponse;
    } else {
      // Create business user
      const requestData = HifiBridgeMappers.mapToHifiBridgeBusinessUser(data);
      const response = await this.hifiBridge.HifiBridgeRequests.createUser(requestData);
      const databaseUserData = HifiBridgeMappers.mapHifiBridgeToDatabaseUser(workspaceId, requestData, response);
      const databaseUser = await IntegrationUserRepo.createIntegrationUser(databaseUserData);
      const createdUser = await IntegrationUserRepo.createIntegrationUser(databaseUser);
      if (!createdUser) {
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
    userId: string,
    data: HifiBridgeInterfaces.IndividualKycUpdate | HifiBridgeInterfaces.BusinessKycUpdate
  ): Promise<any> {
    const response = await this.hifiBridge.HifiBridgeRequests.updateKyc(userId, data);
  }

  async submitKyc(userId: string, data: HifiBridgeInterfaces.SubmitKycRequest): Promise<HifiBridgeInterfaces.SubmitKycResponse> {
    const response = await this.hifiBridge.HifiBridgeRequests.submitKyc(userId, data);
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

  async addTransaction(data: any): Promise<UnifiedTypes.UnifiedTransaction> {
    throw new Error('HifiBridge does not support adding transactions');
  }

  async getTransaction(transactionId: string): Promise<UnifiedTypes.UnifiedTransaction> {
    return { id: transactionId } as UnifiedTypes.UnifiedTransaction;
  }

  async listTransactions(filters?: any): Promise<UnifiedTypes.UnifiedTransaction[]> {
    return [];
  }

  async addBeneficiary(data: any): Promise<UnifiedTypes.UnifiedBeneficiary> {
    return {
      id: 'ben_' + Date.now(),
      name: data.name,
      accountNumber: data.accountNumber,
      country: data.country,
      currency: data.currency,
      status: 'active'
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
}

class GraphAdapter implements IProviderAdapter {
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
  async createAccount(userId: string, data: any): Promise<UnifiedTypes.UnifiedBankAccount> {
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

  async addTransaction(data: any): Promise<UnifiedTypes.UnifiedTransaction> {
    throw new Error('Method not implemented.');
  }

  async getTransaction(transactionId: string): Promise<UnifiedTypes.UnifiedTransaction> {
    return { id: transactionId } as UnifiedTypes.UnifiedTransaction;
  }

  async listTransactions(filters?: any): Promise<UnifiedTypes.UnifiedTransaction[]> {
    return [];
  }

  async addBeneficiary(data: any): Promise<UnifiedTypes.UnifiedBeneficiary> {
    return {
      id: 'ben_' + Date.now(),
      name: data.name,
      accountNumber: data.accountNumber,
      country: data.country,
      currency: data.currency,
      status: 'active'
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
}

// Brails Adapter
class BrailsAdapter implements IProviderAdapter {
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

  async addTransaction(data: any): Promise<UnifiedTypes.UnifiedTransaction> {
    throw new Error('Method not implemented.');
  }

  async getTransaction(transactionId: string): Promise<UnifiedTypes.UnifiedTransaction> {
    return { id: transactionId } as UnifiedTypes.UnifiedTransaction;
  }

  async listTransactions(filters?: any): Promise<UnifiedTypes.UnifiedTransaction[]> {
    return [];
  }

  async addBeneficiary(data: any): Promise<UnifiedTypes.UnifiedBeneficiary> {
    return {
      id: 'ben_' + Date.now(),
      name: data.name,
      accountNumber: data.accountNumber,
      country: data.country,
      currency: data.currency,
      status: 'active'
    };
  }

  async getBeneficiary(beneficiaryId: string): Promise<UnifiedTypes.UnifiedBeneficiary> {
    return { id: beneficiaryId } as UnifiedTypes.UnifiedBeneficiary;
  }

  async listBeneficiaries(): Promise<UnifiedTypes.UnifiedBeneficiary[]> {
    return [];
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
