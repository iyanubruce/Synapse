import * as UnifiedTypes from '../../interfaces/unified';
import HifiBridgeIntegration from '../../integrations/hifi-bridge/index';
import GraphIntegration from '../../integrations/graph/index';
import * as GraphMappers from '../mappers/graph';
import * as HifiBridgeMappers from '../mappers/hifi-bridge';
import * as BrailMappers from '../mappers/brails';
import BrailIntegration from '../../integrations/brails';
import * as IntegrationUserRepo from '../../database/repositories/integrations/user';
import * as IntegrationKycRepo from '../../database/repositories/integrations/kyc';
import * as DatabaseMappers from '../mappers/database';
import {
  IntegrationKycLevel,
  IntegrationKycStatus,
  IntegrationProvider,
  IntegrationAccountStatusDetailed,
  IntegrationCardStatus,
  IntegrationUserType,
  IntegrationTransactionCategory,
  IntegrationTransactionType
} from '../../constants/integrations';
import * as HifiBridgeInterfaces from '../../interfaces/hifi-bridge';
import * as GraphInterfaces from '../../interfaces/graph';
import { Types } from 'mongoose';
import mongoose from 'mongoose';
import * as IntegrationKycDocumentRepo from '../../database/repositories/integrations/kyc-document';
import { IntegrationKycAttributes } from '../../database/models/integrations/kyc';
import { IntegrationUserAttributes } from '../../database/models/integrations/user';
import * as BrailInterfaces from '../../interfaces/brails';
import * as UboRepo from '../../database/repositories/integrations/beneficial-owner';
import * as IntegrationAccountRepo from '../../database/repositories/integrations/account';
import * as IntegrationTransactionRepo from '../../database/repositories/integrations/transaction';
import * as IntegrationCardRepo from '../../database/repositories/integrations/card';
import * as IntegrationPayoutDestinationRepo from '../../database/repositories/integrations/payout-destination';
import {
  IntegrationPayoutDestinationStatus,
  IntegrationPayoutDestinationType,
  IntegrationTransactionStatus,
  IntegrationTransactionMethod
} from '../../constants/integrations';
import * as IntegrationExchangeRateRepo from '../../database/repositories/integrations/exchange-rate';
import { BadGatewayError, BadRequestError, NotImplementedError, NotSupportedError, ResourceNotFoundError } from '../../errors';
import { IProviderAdapter } from './IProviderAdapter';
import workspace from 'src/api/v1/routes/workspace';
import { skip } from 'node:test';

export class HifiBridgeAdapter implements IProviderAdapter {
  private hifiBridge: HifiBridgeIntegration;

  constructor() {
    this.hifiBridge = new HifiBridgeIntegration();
  }

  async createUser(data: UnifiedTypes.CreateIndividualUserInput, workspaceId: string): Promise<UnifiedTypes.CreateUserResponse> {
    // Create individual x
    const requestData = HifiBridgeMappers.mapToHifiBridgeIndividualUser(data);
    const response = await this.hifiBridge.HifiBridgeRequests.createUser(requestData);
    const databaseUserData = HifiBridgeMappers.mapHifiBridgeToDatabaseUser(workspaceId, requestData, response);
    const databaseUser = await IntegrationUserRepo.createIntegrationUser(databaseUserData);
    if (!databaseUser) {
      throw new Error('Failed to create individual user in database');
    }
    const unifiedResponse = HifiBridgeMappers.mapHifiBridgeIndividualToUnifiedResponse(response, databaseUser);
    return unifiedResponse;
  }
  async createBusiness(
    data: UnifiedTypes.CreateBusinessUserInput,
    workspaceId: string
  ): Promise<UnifiedTypes.CreateBusinessResponse> {
    const requestData = HifiBridgeMappers.mapToHifiBridgeBusinessUser(data);
    const response = await this.hifiBridge.HifiBridgeRequests.createUser(requestData);
    console.log(workspaceId);
    const databaseUserData = HifiBridgeMappers.mapHifiBridgeToDatabaseUser(workspaceId, requestData, response);
    const databaseUser = await IntegrationUserRepo.createIntegrationUser(databaseUserData);
    if (!databaseUser) {
      throw new Error('Failed to create business user in database');
    }
    const unifiedResponse = HifiBridgeMappers.mapHifiBridgeCreatedBusinessToUnifiedResponse(response, databaseUser);
    return unifiedResponse;
  }
  async getUser(userId: string, workspaceId: string): Promise<UnifiedTypes.UnifiedUser> {
    const user = await IntegrationUserRepo.getIntegrationUserById(userId);
    if (!user || user.workspaceId.toString() !== workspaceId || user.provider !== IntegrationProvider.HifiBridge) {
      throw new BadRequestError(`User ${userId} not found`);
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
    const existingUser = await IntegrationUserRepo.getIntegrationUserById(userId);

    if (
      !existingUser ||
      existingUser.workspaceId.toString() !== workspaceId ||
      existingUser.provider !== IntegrationProvider.HifiBridge
    ) {
      throw new BadRequestError(`User ${userId} not found`);
    }

    const updateData = HifiBridgeMappers.mapToHifiBridgeUserUpdate(data);
    const response = await this.hifiBridge.HifiBridgeRequests.updateUser(existingUser.providerUserId, updateData);
    const unifiedResponse =
      existingUser.userType === 'individual'
        ? HifiBridgeMappers.mapHifiBridgeIndividualToUnifiedResponse(response, existingUser)
        : HifiBridgeMappers.mapHifiBridgeBusinessToUnifiedResponse(response, existingUser);
    const updatePayload = DatabaseMappers.parseUpdatePayload(data, unifiedResponse, existingUser);
    const updatedUser = await IntegrationUserRepo.updateIntegrationUser(existingUser._id, updatePayload);

    if (!updatedUser) {
      throw new Error(`Failed to retrieve updated user ${userId}`);
    }

    return DatabaseMappers.mapDatabaseUserToUnified(updatedUser);
  }

  //KYC
  async listAllKycStatuses(
    data: {
      userId?: string;
      createdAfter?: Date;
      createdBefore?: Date;
      status?: string;
      limit?: number;
      skip?: number;
    },
    workspaceId: string
  ): Promise<UnifiedTypes.UnifiedKyc[]> {
    const databaseKyc = await IntegrationKycRepo.getAllIntegrationKyc(
      {
        workspaceId,
        provider: IntegrationProvider.HifiBridge,
        ...(data.status ? { kycStatus: data.status as IntegrationKycStatus } : {}),
        ...(data.userId ? { userId: new Types.ObjectId(data.userId) } : {})
      },
      { ...(data.limit ? { limit: data.limit } : {}), ...(data.skip ? { skip: data.skip } : {}), sort: { createdAt: -1 } }
    );

    if (!databaseKyc || databaseKyc.length === 0) {
      return [];
    }

    const kycStatuses: UnifiedTypes.UnifiedKyc[] = databaseKyc.map((kyc) => {
      return DatabaseMappers.mapDatabaseKycToUnified(kyc);
    });
    return kycStatuses;
  }
  async retrieveKycInfo(userId: string, workspaceId: string): Promise<HifiBridgeInterfaces.RetrieveKycInfoResponse> {
    const existingUser = await IntegrationUserRepo.getIntegrationUserById(new Types.ObjectId(userId));
    if (
      !existingUser ||
      existingUser.provider !== IntegrationProvider.HifiBridge ||
      existingUser.workspaceId.toString() !== workspaceId
    ) {
      throw new BadRequestError(`User ${userId} not found`);
    }
    const response = await this.hifiBridge.HifiBridgeRequests.retrieveKycInfo(existingUser.providerUserId);
    return response;
  }

  async retrieveKycStatus(
    userId: string,
    rails: HifiBridgeInterfaces.RailsEnum,
    workspaceId: string
  ): Promise<UnifiedTypes.KycStatus> {
    const existingUser = await IntegrationUserRepo.getIntegrationUserById(new Types.ObjectId(userId));
    if (
      !existingUser ||
      existingUser.provider !== IntegrationProvider.HifiBridge ||
      existingUser.workspaceId.toString() !== workspaceId
    ) {
      throw new BadRequestError(`User ${userId} not found`);
    }
    const response = await this.hifiBridge.HifiBridgeRequests.retrieveKycStatus(existingUser.providerUserId, { rails: rails });
    return response;
  }

  async retrieveKycRequirements(
    workspaceId: string,
    userId: string,
    rails: HifiBridgeInterfaces.RailsEnum
  ): Promise<UnifiedTypes.KycRequirements> {
    const existingUser = await IntegrationUserRepo.getIntegrationUserById(new Types.ObjectId(userId));
    if (
      !existingUser ||
      existingUser.provider !== IntegrationProvider.HifiBridge ||
      existingUser.workspaceId.toString() !== workspaceId
    ) {
      throw new BadRequestError(`User ${userId} not found`);
    }
    const response = await this.hifiBridge.HifiBridgeRequests.retrieveKycRequirements(existingUser.providerUserId, rails);
    let unifiedResponse = HifiBridgeMappers.mapHifiBridgeKycRequirementsToUnifiedKycRequirements(response);
    unifiedResponse.userId = userId;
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
      throw new ResourceNotFoundError(`User ${userId} not found`);
    }
    const response = await this.hifiBridge.HifiBridgeRequests.updateKyc(existingUser.providerUserId, data);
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
    let databaseData;
    if (existingKyc) {
      databaseData = await IntegrationKycRepo.updateIntegrationKyc(existingKyc._id, kycData);
    } else {
      databaseData = await IntegrationKycRepo.createIntegrationKyc(kycData);
    }

    return databaseData;
  }

  async submitKyc(
    workspaceId: string,
    userId: string,
    data: HifiBridgeInterfaces.SubmitKycRequest
  ): Promise<HifiBridgeInterfaces.SubmitKycResponse> {
    const existingUser = await IntegrationUserRepo.getIntegrationUserById(new Types.ObjectId(userId));

    if (
      !existingUser ||
      existingUser.workspaceId.toString() !== workspaceId ||
      existingUser.provider !== IntegrationProvider.HifiBridge
    ) {
      throw new ResourceNotFoundError(`User ${userId} not found`);
    }
    const existingKyc = await IntegrationKycRepo.getIntegrationKycByUserAndProvider(
      existingUser._id,
      IntegrationProvider.HifiBridge
    );

    if (!existingKyc) {
      throw new ResourceNotFoundError(`KYC record for user ${userId} not found use the updateKyc endpoint first`);
    }
    const response = await this.hifiBridge.HifiBridgeRequests.submitKyc(existingUser.providerUserId, data);

    await IntegrationKycRepo.updateIntegrationKyc(existingKyc._id, { kycStatus: IntegrationKycStatus.Created });

    return response;
  }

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

  async generateKycLink(
    workspaceId: string,
    userId: string,
    data: HifiBridgeInterfaces.KycLinkForUnlockingRails
  ): Promise<HifiBridgeInterfaces.KycLinkObject> {
    const existingUser = await IntegrationUserRepo.getIntegrationUserById(new Types.ObjectId(userId));

    if (
      !existingUser ||
      existingUser.provider !== IntegrationProvider.HifiBridge ||
      existingUser.workspaceId.toString() !== workspaceId
    ) {
      throw new BadRequestError(`User ${userId} not found`);
    }

    data.userId = existingUser.providerUserId;
    console.log('data:', data);
    const response = await this.hifiBridge.HifiBridgeRequests.generateKycLink(data);

    return response;
  }
  ///DOCUMENTS & BENEFICIAL OWNERS
  async listAllDocuments(entityId: string, workspaceId: string): Promise<UnifiedTypes.UnifiedDocument[]> {
    const existingUser = await IntegrationUserRepo.getIntegrationUserById(new Types.ObjectId(entityId));
    if (
      !existingUser ||
      existingUser.provider !== IntegrationProvider.HifiBridge ||
      existingUser.workspaceId.toString() !== entityId
    ) {
      throw new Error(`User ${entityId} not found`);
    }

    const userDocuments = await IntegrationKycDocumentRepo.getIntegrationKycDocumentsByUser(existingUser._id);
    if (!userDocuments || userDocuments.length === 0) {
      return [];
    }
    return userDocuments.map((doc) => DatabaseMappers.mapDatabaseDocumentToUnified(doc));
  }

  async retrieveDocument(documentId: string, entityId: string, workspaceId: string): Promise<UnifiedTypes.UnifiedDocument> {
    const existingUser = await IntegrationUserRepo.getIntegrationUserById(new Types.ObjectId(entityId));
    if (
      !existingUser ||
      existingUser.workspaceId.toString() !== workspaceId ||
      existingUser.provider !== IntegrationProvider.HifiBridge
    ) {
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
      throw new BadRequestError(`User ${entityId} not found`);
    }
    console.log(data, 'this is the data in adapter');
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

  async createMultipleDocuments(
    workspaceId: string,
    entityId: string,
    documents: UnifiedTypes.CreateDocumentInput[]
  ): Promise<UnifiedTypes.UnifiedDocument[]> {
    const existingUser = await IntegrationUserRepo.getIntegrationUserById(new Types.ObjectId(entityId));
    console.log('provider user id', existingUser?.providerUserId);
    if (!existingUser || existingUser?.workspaceId.toString() !== workspaceId) {
      throw new BadRequestError(`User ${entityId} not found`);
    }
    console.log('documents', documents);
    const requestData = documents.map((doc) => HifiBridgeMappers.mapToHifiBridgeDocument(doc));
    const response = await this.hifiBridge.HifiBridgeRequests.addDocuments(existingUser.providerUserId, requestData);

    // Save to database
    const createdDocuments: UnifiedTypes.UnifiedDocument[] = [];
    const session = await mongoose.startSession();
    session.startTransaction();
    try {
      for (const docResponse of response.data) {
        const databaseDocumentData = HifiBridgeMappers.mapHifiBridgeToDatabaseKycDocument(
          docResponse,
          existingUser.workspaceId,
          existingUser._id
        );
        const document = await IntegrationKycDocumentRepo.createIntegrationKycDocument(databaseDocumentData, session);
        if (!document) {
          throw new BadGatewayError('Failed to create document in database');
        }
        createdDocuments.push(DatabaseMappers.mapDatabaseDocumentToUnified(document));
      }
      await session.commitTransaction();

      return createdDocuments;
    } catch (error) {
      await session.abortTransaction();
      throw error;
    } finally {
      session.endSession();
    }
  }
  async updateDocument(
    workspaceId: string,
    id: string,
    data: Partial<UnifiedTypes.UnifiedDocument>
  ): Promise<UnifiedTypes.UnifiedDocument> {
    const existingDocument = await IntegrationKycDocumentRepo.getIntegrationKycDocumentById(new Types.ObjectId(id));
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
      throw new ResourceNotFoundError(`User ${entityId} not found`);
    }

    if (existingUser.provider !== IntegrationProvider.HifiBridge) {
      throw new ResourceNotFoundError(`User ${entityId} is not a HifiBridge user`);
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
      throw new ResourceNotFoundError(`Ubo ${uboId} not found`);
    }

    if (existingUbo.provider !== IntegrationProvider.HifiBridge) {
      throw new ResourceNotFoundError(`Ubo ${uboId} is not a HifiBridge ubo`);
    }

    const businessUser = await IntegrationUserRepo.getIntegrationUserById(existingUbo.integrationUserId);
    if (!businessUser) {
      throw new ResourceNotFoundError(`Business user not found for UBO ${uboId}`);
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
      throw new ResourceNotFoundError(`Failed to update UBO ${uboId}`);
    }

    return DatabaseMappers.mapDatabaseUboToUnifiedUbo(updatedUbo);
  }

  async deleteUbo(workspaceId: string, uboId: string): Promise<void> {
    throw new ResourceNotFoundError('HifiBridge does not support UBO deletion');
  }

  async deleteDocument(workspaceId: string, documentId: string): Promise<void> {
    throw new ResourceNotFoundError('HifiBridge does not support document deletion');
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
      limit: data.limit || 100,
      skip: data.page ? (data.page - 1) * (data.limit || 100) : 0,
      sort: { createdAt: -1 }
    });
    console.log('accounts retrieved from db', accounts.length);
    return accounts.map((account) => DatabaseMappers.mapDatabaseAccountToUnified(account));
  }

  async getBankAccount(workspaceId: string, accountId: string): Promise<UnifiedTypes.UnifiedBankAccount> {
    const existingAccount = await IntegrationAccountRepo.getIntegrationAccountById(new Types.ObjectId(accountId));
    console.log('existing account', existingAccount);
    if (
      !existingAccount ||
      existingAccount.provider !== IntegrationProvider.HifiBridge ||
      existingAccount.workspaceId.toString() !== workspaceId
    ) {
      throw new ResourceNotFoundError(`Account ${accountId} not found`);
    }
    return DatabaseMappers.mapDatabaseAccountToUnified(existingAccount);
  }
  async createBankAccount(workspaceId: string, userId: string, data: any): Promise<UnifiedTypes.UnifiedBankAccount> {
    console.log('reached');

    const existingUser = await IntegrationUserRepo.getIntegrationUserById(new Types.ObjectId(userId));
    console.log('existing user', existingUser);
    if (
      !existingUser ||
      existingUser.workspaceId.toString() !== workspaceId ||
      existingUser.provider !== IntegrationProvider.HifiBridge
    ) {
      throw new ResourceNotFoundError(`User ${userId} not found`);
    }

    // const requestData = HifiBridgeMappers.mapToHifiBridgeBankAccount(data);
    // console.log('data passed to hifi', requestData);
    const createResponse = await this.hifiBridge.HifiBridgeRequests.createAccount(existingUser.providerUserId, data);

    // Fetch the created account to get full details
    const accountDetails = await this.hifiBridge.HifiBridgeRequests.retrieveAccount(
      existingUser.providerUserId,
      createResponse.id
    );
    console.log('account details', accountDetails);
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
    const user = await IntegrationUserRepo.getIntegrationUserById(existingAccount.integrationUserId);
    const virtualAccountDetails = await this.hifiBridge.HifiBridgeRequests.retrieveVirtualAccount(
      user?.providerUserId!,
      existingAccount.providerAccountId
    );
    console.log('virtual account details', virtualAccountDetails);
    const databaseAccountData = HifiBridgeMappers.mapHifiBridgeVirtualAccountToDatabaseAccount(
      virtualAccountDetails,
      user?.workspaceId!,
      user?._id!
    );
    const updatedAccount = await IntegrationAccountRepo.updateIntegrationAccount(accountId, databaseAccountData);
    if (!updatedAccount) {
      throw new BadGatewayError(`Failed to retrieve updated Virtual Account ${accountId}`);
    }
    return DatabaseMappers.mapDatabaseAccountToUnifiedVirtualAccount(updatedAccount);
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
    console.log(createResponse, 'create response');
    const databaseAccountData = HifiBridgeMappers.mapHifiBridgeVirtualAccountToDatabaseAccount(
      createResponse.accountInfo,
      existingUser.workspaceId,
      existingUser._id
    );
    const createdAccount = await IntegrationAccountRepo.createIntegrationAccount(databaseAccountData);
    return DatabaseMappers.mapDatabaseAccountToUnifiedVirtualAccount(createdAccount);
  }

  createUserAndVirtualAccount(
    workspaceId: string,
    data: UnifiedTypes.CreateVirtualAccountInput
  ): Promise<{ user: UnifiedTypes.UnifiedUser; virtualAccount: UnifiedTypes.UnifiedVirtualAccount }> {
    throw new NotSupportedError('HifiBridge does not support createUserAndVirtualAccount operation');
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
    console.log('response', response);
    const databaseAccountData = HifiBridgeMappers.mapHifiBridgeVirtualAccountToDatabaseAccount(
      response.virtualAccountInfo,
      existingAccount.workspaceId,
      existingAccount.integrationUserId
    );
    console.log('reached');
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

  async simulateDepositToVirtualAccount(
    workspaceId: string,
    accountId: string,
    data: any
  ): Promise<HifiBridgeInterfaces.SimulateVirtualAccountDepositRequestData> {
    const existingAccount = await IntegrationAccountRepo.getIntegrationAccountById(new Types.ObjectId(accountId));
    if (
      !existingAccount ||
      existingAccount.workspaceId.toString() !== workspaceId ||
      existingAccount.provider !== IntegrationProvider.HifiBridge
    ) {
      throw new Error(`Virtual Account ${accountId} not found`);
    }
    const user = await IntegrationUserRepo.getIntegrationUserById(existingAccount.integrationUserId);
    console.log(user);
    data.requestId = crypto.randomUUID();
    const response = await this.hifiBridge.HifiBridgeRequests.simulateVirtualAccountDeposit(
      user?.providerUserId!,
      existingAccount.providerAccountId,
      data
    );

    return response;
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
      throw new ResourceNotFoundError(`User ${userId} not found`);
    }

    if (!chain || !currency) {
      throw new BadRequestError('Chain and currency parameters are required for HifiBridge');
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
      throw new ResourceNotFoundError(`User ${userId} not found`);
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
      throw new ResourceNotFoundError(`User ${userId} not found`);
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
      throw new ResourceNotFoundError(`User ${userId} not found`);
    }

    const requestData: HifiBridgeInterfaces.AddWalletsRequestData = {
      chains: chains as any
    };

    const response = await this.hifiBridge.HifiBridgeRequests.addWallets(existingUser.providerUserId, requestData);

    // Update database with new wallet information
    const updateData: Partial<IntegrationUserAttributes> = {
      wallets: response.wallets,
      raw: response
    };

    const updatedUser = await IntegrationUserRepo.updateIntegrationUser(new Types.ObjectId(userId), updateData);
    if (!updatedUser) {
      throw new BadGatewayError('Failed to update user in database');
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
      throw new ResourceNotFoundError(`User ${userId} not found`);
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
      throw new ResourceNotFoundError(`User ${userId} not found`);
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

    if (!response.deposits) {
      return [];
    }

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
    throw new Error('HifiBridge does not support Brails wallet endpoints');
  }

  async initializeCollection(workspaceId: string, data: BrailInterfaces.InitializeCollectionRequestData): Promise<any> {
    throw new Error('HifiBridge does not support Brails collections');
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
    // 1. Correctly define the filter using $in for multiple categories
    const queryFilter = {
      workspaceId, // Repository handles conversion to ObjectId if needed
      provider: IntegrationProvider.HifiBridge,
      transactionCategory: {
        $in: [IntegrationTransactionCategory.Offramp]
      }
    };

    // 2. Pass the dynamic queryFilter instead of the hardcoded one
    const payouts = await IntegrationTransactionRepo.getAllIntegrationTransactions(queryFilter, {
      limit: filters?.limit || filters?.perPage || 100,
      skip: filters?.skip || ((filters?.page || 1) - 1) * (filters?.perPage || 100)
    });

    console.log(`Fetched ${payouts.length} payouts from DB`);
    return payouts.map((payout) => payout.raw);
  }

  async retrieveOfframp(workspaceId: string, transferId: string): Promise<UnifiedTypes.UnifiedPayout> {
    const response = await this.hifiBridge.HifiBridgeRequests.retrieveOfframp(transferId);
    return HifiBridgeMappers.mapHifiBridgeOfframpToUnified(response);
  }

  //Offramps
  async retrieveOfframpRate(data: UnifiedTypes.RetrieveOfframpRateInput): Promise<UnifiedTypes.UnifiedOfframpRate> {
    console.log('Retrieving offramp rate with data:', data);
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
    console.log('Creating offramp with initial data:', data);
    const existingUser = await IntegrationUserRepo.getIntegrationUserById(new Types.ObjectId(data.source?.userId!));
    const existingDestinationUser = await IntegrationUserRepo.getIntegrationUserById(
      new Types.ObjectId(data.destination?.userId)
    );
    console.log('Existing source user:', existingUser);
    console.log('Existing destination user:', existingDestinationUser);
    if (
      !existingDestinationUser ||
      existingDestinationUser.workspaceId.toString() !== workspaceId ||
      existingDestinationUser.provider !== IntegrationProvider.HifiBridge
    ) {
      throw new ResourceNotFoundError(`Destination User ${data.destination?.userId} not found`);
    }

    if (!data.source?.externalWalletId) {
      if (
        !existingUser ||
        existingUser.provider !== IntegrationProvider.HifiBridge ||
        existingUser.workspaceId.toString() !== workspaceId
      ) {
        throw new ResourceNotFoundError(
          `user ${data.source?.userId} does not exist a valid user Id or external Id must be provided`
        );
      }
    }

    if (data.source.userId) {
      if (existingUser) {
        data.source.userId = existingUser.providerUserId;
      }
    }

    if (data.destination?.userId) {
      if (existingDestinationUser) {
        data.destination.userId = existingDestinationUser.providerUserId;
      }
    }

    console.log('Creating offramp with data:', data);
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

  //On-Ramps

  async createOnramp(
    workpsaceId: string,
    data: HifiBridgeInterfaces.CreateOnrampRequestData
  ): Promise<HifiBridgeInterfaces.OnrampResponseData> {
    console.log('Creating onramp with data:', data);
    const existingUser = await IntegrationUserRepo.getIntegrationUserById(new Types.ObjectId(data.source.userId!));
    if (
      !existingUser ||
      existingUser.workspaceId.toString() !== workpsaceId ||
      existingUser.provider !== IntegrationProvider.HifiBridge
    ) {
      throw new ResourceNotFoundError(`User ${data.source.userId} not found`);
    }

    if (!data.destination?.externalWalletId && !data.destination?.userId) {
      throw new BadRequestError('Either destination userId or externalWalletId must be provided for onramp');
    }

    if (data.destination?.userId) {
      const existingDestinationUser = await IntegrationUserRepo.getIntegrationUserById(
        new Types.ObjectId(data.destination.userId)
      );
      if (
        !existingDestinationUser ||
        existingDestinationUser.workspaceId.toString() !== workpsaceId ||
        existingDestinationUser.provider !== IntegrationProvider.HifiBridge
      ) {
        throw new ResourceNotFoundError(`Destination User ${data.destination.userId} not found`);
      }
      data.destination.userId = existingDestinationUser.providerUserId;
    }

    data.source.userId = existingUser.providerUserId;
    const response = await this.hifiBridge.HifiBridgeRequests.createOnramp(data);
    const databaseData = HifiBridgeMappers.mapHifiBridgeOnrampToDatabaseTransaction(
      response,
      new Types.ObjectId(workpsaceId),
      existingUser._id
    );
    await IntegrationTransactionRepo.createIntegrationTransaction(databaseData as any);
    return response;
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
    throw new BadRequestError('Use createOfframp method for HiFi Bridge payouts');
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

  async uploadFile(file: Express.Multer.File): Promise<HifiBridgeInterfaces.FileUploadResult> {
    return await this.hifiBridge.HifiBridgeRequests.uploadFile(file);
  }

  async generateTosLink(data: HifiBridgeInterfaces.ToSLink): Promise<HifiBridgeInterfaces.ToSLinkObject> {
    const idempotencyKey = crypto.randomUUID();
    const tosData: HifiBridgeInterfaces.ToSLink = {
      idempotencyKey: data.idempotencyKey || idempotencyKey,
      redirectUrl: data.redirectUrl
    };
    return await this.hifiBridge.HifiBridgeRequests.generateTosLink(tosData as HifiBridgeInterfaces.ToSLink);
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
