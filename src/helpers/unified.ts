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
import { IntegrationKycLevel, IntegrationKycStatus, IntegrationProvider, IntegrationUserType } from '../constants/integrations';
import * as HifiBridgeInterfaces from '../interfaces/hifi-bridge';
import * as GraphInterfaces from '../interfaces/graph';
import { Types } from 'mongoose';
import mongoose from 'mongoose';
import * as IntegrationKycDocumentRepo from '../database/repositories/integrations/kyc-document';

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
  createAccount(userId: string, data: any): Promise<UnifiedTypes.UnifiedAccount>;
  getAccount(accountId: string): Promise<UnifiedTypes.UnifiedAccount>;
  listAccounts(userId: string): Promise<UnifiedTypes.UnifiedAccount[]>;
  deleteAccount(accountId: string): Promise<void>;

  createCard(userId: string, data: any): Promise<UnifiedTypes.UnifiedCard>;
  getCard(cardId: string): Promise<UnifiedTypes.UnifiedCard>;
  listCards(userId: string): Promise<UnifiedTypes.UnifiedCard[]>;
  freezeCard(cardId: string): Promise<UnifiedTypes.UnifiedCard>;
  unfreezeCard(cardId: string): Promise<UnifiedTypes.UnifiedCard>;
  terminateCard(cardId: string): Promise<void>;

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

  async upgradePersonKyc(
    workspaceId: string,
    userId: string,
    data: GraphInterfaces.UpgradePersonKycRequestData
  ): Promise<UnifiedTypes.UnifiedUser> {
    throw new Error('HifiBridge does not support Upgrade Person Kyc functionality');
  }

  async createAccount(userId: string, data: any): Promise<UnifiedTypes.UnifiedAccount> {
    return {
      id: 'acc_' + Date.now(),
      userId,
      accountNumber: data.accountNumber,
      currency: data.currency,
      balance: 0,
      status: 'active',
      createdAt: new Date().toISOString()
    };
  }

  async getAccount(accountId: string): Promise<UnifiedTypes.UnifiedAccount> {
    return { id: accountId } as UnifiedTypes.UnifiedAccount;
  }

  async listAccounts(userId: string): Promise<UnifiedTypes.UnifiedAccount[]> {
    return [];
  }

  async deleteAccount(accountId: string): Promise<void> {
    // DELETE /v2/users/{userId}/accounts/{accountId}
  }

  async createCard(userId: string, data: any): Promise<UnifiedTypes.UnifiedCard> {
    throw new Error('HifiBridge does not support card issuance');
  }

  async getCard(cardId: string): Promise<UnifiedTypes.UnifiedCard> {
    throw new Error('HifiBridge does not support cards');
  }

  async listCards(userId: string): Promise<UnifiedTypes.UnifiedCard[]> {
    return [];
  }

  async freezeCard(cardId: string): Promise<UnifiedTypes.UnifiedCard> {
    throw new Error('HifiBridge does not support cards');
  }

  async unfreezeCard(cardId: string): Promise<UnifiedTypes.UnifiedCard> {
    throw new Error('HifiBridge does not support cards');
  }

  async terminateCard(cardId: string): Promise<void> {
    throw new Error('HifiBridge does not support cards');
  }

  async addTransaction(data: any): Promise<UnifiedTypes.UnifiedTransaction> {
    return {
      id: 'txn_' + Date.now(),
      amount: data.amount,
      currency: data.currency,
      type: data.type,
      status: 'completed',
      description: data.description,
      createdAt: new Date().toISOString()
    };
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
    const unifiedResponse = GraphMappers.mapGraphUpdateIndividualToUnifiedResponse(response);

    // Update user record
    const updatePayload = DatabaseMappers.parseUpdatePayload(response.data, unifiedResponse, existingUser);
    await IntegrationUserRepo.updateIntegrationUser(existingUser._id, updatePayload);

    // Update or create KYC record
    const existingKyc = await IntegrationKycRepo.getIntegrationKycByUserAndProvider(existingUser._id, IntegrationProvider.Graph);

    if (existingKyc) {
      await IntegrationKycRepo.updateIntegrationKyc(existingKyc._id, {
        kycStatus: response.data.kyc_status as IntegrationKycStatus,
        kycLevel: response.data.kyc_level as IntegrationKycLevel,
        lastUpdated: new Date(),
        raw: response.data
      });
    } else {
      await IntegrationKycRepo.createIntegrationKyc({
        workspaceId: existingUser.workspaceId,
        userId: existingUser._id,
        provider: IntegrationProvider.Graph,
        providerUserId: userId,
        kycStatus: response.data.kyc_status as IntegrationKycStatus,
        kycLevel: response.data.kyc_level as IntegrationKycLevel,
        lastUpdated: new Date(),
        raw: response.data
      });
    }

    const updatedUser = await IntegrationUserRepo.getIntegrationUserById(existingUser._id);

    if (!updatedUser) {
      throw new Error(`Failed to retrieve updated user ${userId}`);
    }

    return DatabaseMappers.mapDatabaseUserToUnified(updatedUser);
  }

  async createAccount(userId: string, data: any): Promise<UnifiedTypes.UnifiedAccount> {
    return {
      id: 'acc_' + Date.now(),
      userId,
      accountNumber: data.account_number,
      currency: data.currency,
      balance: 0,
      status: 'active',
      createdAt: new Date().toISOString()
    };
  }

  async getAccount(accountId: string): Promise<UnifiedTypes.UnifiedAccount> {
    return { id: accountId } as UnifiedTypes.UnifiedAccount;
  }

  async listAccounts(userId: string): Promise<UnifiedTypes.UnifiedAccount[]> {
    return [];
  }

  async deleteAccount(accountId: string): Promise<void> {
    // DELETE /bank_account/{account_id}
  }

  async createCard(userId: string, data: any): Promise<UnifiedTypes.UnifiedCard> {
    return {
      id: 'card_' + Date.now(),
      userId,
      cardNumber: data.cardNumber,
      cardType: 'virtual',
      balance: data.funding_amount || 0,
      currency: 'USD',
      status: 'active',
      expiry: data.expiry,
      createdAt: new Date().toISOString()
    };
  }

  async getCard(cardId: string): Promise<UnifiedTypes.UnifiedCard> {
    return { id: cardId } as UnifiedTypes.UnifiedCard;
  }

  async listCards(userId: string): Promise<UnifiedTypes.UnifiedCard[]> {
    return [];
  }

  async freezeCard(cardId: string): Promise<UnifiedTypes.UnifiedCard> {
    return { id: cardId, status: 'frozen' } as UnifiedTypes.UnifiedCard;
  }

  async unfreezeCard(cardId: string): Promise<UnifiedTypes.UnifiedCard> {
    return { id: cardId, status: 'active' } as UnifiedTypes.UnifiedCard;
  }

  async terminateCard(cardId: string): Promise<void> {
    // DELETE /card/{card_id}
  }

  async addTransaction(data: any): Promise<UnifiedTypes.UnifiedTransaction> {
    return {
      id: 'txn_' + Date.now(),
      amount: data.amount,
      currency: data.currency,
      type: data.type,
      status: 'completed',
      description: data.description,
      createdAt: new Date().toISOString()
    };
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

  async upgradePersonKyc(
    workspaceId: string,
    userId: string,
    data: GraphInterfaces.UpgradePersonKycRequestData
  ): Promise<UnifiedTypes.UnifiedUser> {
    throw new Error('Brails does not support Upgrade Person Kyc functionality');
  }

  async createAccount(userId: string, data: any): Promise<UnifiedTypes.UnifiedAccount> {
    return {
      id: 'acc_' + Date.now(),
      userId,
      accountNumber: data.accountNumber,
      currency: data.currency,
      balance: 0,
      status: 'active',
      createdAt: new Date().toISOString()
    };
  }

  async getAccount(accountId: string): Promise<UnifiedTypes.UnifiedAccount> {
    return { id: accountId } as UnifiedTypes.UnifiedAccount;
  }

  async listAccounts(userId: string): Promise<UnifiedTypes.UnifiedAccount[]> {
    return [];
  }

  async deleteAccount(accountId: string): Promise<void> {
    // Brails does not support account deletion
  }

  async createCard(userId: string, data: any): Promise<UnifiedTypes.UnifiedCard> {
    return {
      id: 'card_' + Date.now(),
      userId,
      cardNumber: data.cardNumber,
      cardType: 'virtual',
      balance: data.amount || 0,
      currency: 'USD',
      status: 'active',
      expiry: data.expiry,
      createdAt: new Date().toISOString()
    };
  }

  async getCard(cardId: string): Promise<UnifiedTypes.UnifiedCard> {
    return { id: cardId } as UnifiedTypes.UnifiedCard;
  }

  async listCards(userId: string): Promise<UnifiedTypes.UnifiedCard[]> {
    return [];
  }

  async freezeCard(cardId: string): Promise<UnifiedTypes.UnifiedCard> {
    return { id: cardId, status: 'frozen' } as UnifiedTypes.UnifiedCard;
  }

  async unfreezeCard(cardId: string): Promise<UnifiedTypes.UnifiedCard> {
    return { id: cardId, status: 'active' } as UnifiedTypes.UnifiedCard;
  }

  async terminateCard(cardId: string): Promise<void> {
    // POST /virtualcards/terminate
  }

  async addTransaction(data: any): Promise<UnifiedTypes.UnifiedTransaction> {
    return {
      id: 'txn_' + Date.now(),
      amount: data.amount,
      currency: data.currency,
      type: data.type,
      status: 'completed',
      description: data.description,
      createdAt: new Date().toISOString()
    };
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
