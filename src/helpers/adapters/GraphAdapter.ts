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
import * as FinancialAccountRepo from '../../database/repositories/financial-account';
import { CurrencyEnum } from '../../database/models/financial-account';
import config from '../../config/env';
import { calculateBalanceAfterDeduction } from '../utilities';
import { convertCurrency } from '../../cron/tasks/update-exchange-rates';
import * as FinancialAccountTransactionRepo from '../../database/repositories/transaction';
import { OperationType } from '../../constants/financial-account-transactions';

export class GraphAdapter implements IProviderAdapter {
  private graph: GraphIntegration;

  constructor() {
    this.graph = new GraphIntegration();
  }

  async createUser(data: UnifiedTypes.CreateIndividualUserInput, workspaceId: string): Promise<UnifiedTypes.CreateUserResponse> {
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
      let returnData = GraphMappers.mapGraphIndividualToUnifiedResponse(response);
      returnData.id = createdUser._id.toString();
      return returnData;
    } catch (error) {
      await session.abortTransaction();
      throw new Error('Failed to create individual user in database');
    } finally {
      session.endSession();
    }
  }

  async createBusiness(
    data: UnifiedTypes.CreateBusinessUserInput,
    workspaceId: string
  ): Promise<UnifiedTypes.CreateBusinessResponse> {
    const requestData = await GraphMappers.mapToGraphBusinessUser(workspaceId, data);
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

      await session.commitTransaction();
      return GraphMappers.mapGraphBusinessToUnifiedResponse(response, createdUser._id.toString());
    } catch (error) {
      await session.abortTransaction();
      throw new BadRequestError('Failed to create business user in database');
    } finally {
      session.endSession();
    }
  }
  async getUser(userId: string, workspaceId: string): Promise<UnifiedTypes.UnifiedUser> {
    const user = await IntegrationUserRepo.getIntegrationUserById(new Types.ObjectId(userId));

    if (!user || user.workspaceId.toString() !== workspaceId || user.provider !== IntegrationProvider.Graph) {
      throw new BadRequestError(`User ${userId} not found`);
    }
    if (user.provider !== IntegrationProvider.Graph) {
      throw new BadRequestError(`User ${userId} is not a Graph user`);
    }
    return DatabaseMappers.mapDatabaseUserToUnified(user);
  }

  async listUsers(workspaceId: string, filters?: UnifiedTypes.ListUsersFilters): Promise<UnifiedTypes.UnifiedUser[]> {
    const { limit, skip, sort, ...rest } = filters || {};
    const users = await IntegrationUserRepo.getAllIntegrationUsers(
      {
        workspaceId: workspaceId,
        provider: IntegrationProvider.Graph,
        ...rest
      },
      {
        limit,
        skip,
        sort
      }
    );
    return users.map((user) => DatabaseMappers.mapDatabaseUserToUnified(user));
  }

  async updateUser(
    workspaceId: string,
    userId: string,
    data: Partial<UnifiedTypes.UnifiedUser>
  ): Promise<UnifiedTypes.UnifiedUser> {
    const existingUser = await IntegrationUserRepo.getIntegrationUserById(new Types.ObjectId(userId));

    if (
      !existingUser ||
      existingUser.workspaceId.toString() !== workspaceId ||
      existingUser.provider !== IntegrationProvider.Graph
    ) {
      throw new BadRequestError(`User ${userId} not found`);
    }

    if (existingUser.userType === 'business') {
      throw new BadRequestError('Graph does not provide Business user updates');
    }

    const updateData = GraphMappers.mapToGraphUserUpdate(data);
    const response = await this.graph.GraphRequests.updatePerson(existingUser.providerUserId, updateData, 'live');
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
  ): Promise<UnifiedTypes.UnifiedKyc[]> {
    throw new NotSupportedError('Graph does not provide list all KycStatus functionality');
  }
  retrieveKycInfo(userId: string, workspaceId: string): Promise<HifiBridgeInterfaces.RetrieveKycInfoResponse> {
    throw new NotSupportedError('Graph does not provide Retrieve KycInfo functionality');
  }

  retrieveKycStatus(userId: string, rails: HifiBridgeInterfaces.RailsEnum, workspaceId: string): Promise<UnifiedTypes.KycStatus> {
    throw new NotSupportedError('Graph does not provide Retrieve KycStatus functionality');
  }

  async retrieveKycRequirements(
    workspaceId: string,
    userId: string,
    rails: HifiBridgeInterfaces.RailsEnum
  ): Promise<UnifiedTypes.KycRequirements> {
    throw new NotSupportedError('Graph does not provide Retrieve KycRequirements functionality');
  }

  generateKycLink(
    workspaceId: string,
    userId: string,
    data: HifiBridgeInterfaces.KycLinkForUnlockingRails
  ): Promise<HifiBridgeInterfaces.KycLinkObject> {
    throw new NotSupportedError('Graph does not provide KYC link generation functionality');
  }

  updateKyc(
    workspaceId: string,
    userId: string,
    data: HifiBridgeInterfaces.IndividualKycUpdate | HifiBridgeInterfaces.BusinessKycUpdate
  ): Promise<HifiBridgeInterfaces.RetrieveKycInfoResponse> {
    throw new NotSupportedError('Graph does not provide Update Kyc functionality');
  }
  submitKyc(
    workspaceId: string,
    userId: string,
    data: HifiBridgeInterfaces.SubmitKycRequest
  ): Promise<HifiBridgeInterfaces.SubmitKycResponse> {
    throw new NotSupportedError('Graph does not provide Submit Kyc functionality');
  }

  async upgradePersonKyc(
    workspaceId: string,
    userId: string,
    data: GraphInterfaces.UpgradePersonKycRequestData
  ): Promise<UnifiedTypes.UnifiedUser> {
    const existingUser = await IntegrationUserRepo.getIntegrationUserById(new Types.ObjectId(userId));

    if (
      !existingUser ||
      existingUser.workspaceId.toString() !== workspaceId ||
      existingUser.provider !== IntegrationProvider.Graph
    ) {
      throw new BadRequestError(`User ${userId} not found`);
    }

    const response = await this.graph.GraphRequests.upgradePersonKyc(existingUser.providerUserId, data, 'live');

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
    if (!existingUser || existingUser.provider !== IntegrationProvider.Graph) {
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
      throw new BadRequestError(`User ${entityId} not found`);
    }

    const document = await IntegrationKycDocumentRepo.getIntegrationKycDocumentById(new Types.ObjectId(documentId));
    if (!document) {
      throw new BadRequestError(`Document ${documentId} not found`);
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
    data.entityId = existingUser.providerUserId;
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
      throw new BadRequestError('Failed to create document in database');
    }

    return DatabaseMappers.mapDatabaseDocumentToUnified(document);
  }

  createMultipleDocuments(
    workspaceId: string,
    entityId: string,
    documents: UnifiedTypes.CreateDocumentInput[]
  ): Promise<UnifiedTypes.UnifiedDocument[]> {
    throw new NotSupportedError('Graph does not support create multiple documents functionality');
  }

  updateDocument(
    workspaceId: string,
    id: string,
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

  //Onramps
  createOnramp(
    workspaceId: string,
    data: HifiBridgeInterfaces.CreateOnrampRequestData
  ): Promise<HifiBridgeInterfaces.OnrampResponseData> {
    throw new BadGatewayError('Graph provider does not support on-ramps');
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
    // const graphAccounts = await this.graph.GraphRequests.listBankAccounts();
    return accounts.map((account) => DatabaseMappers.mapDatabaseAccountToUnified(account));
  }

  async getBankAccount(workspaceId: string, accountId: string): Promise<UnifiedTypes.UnifiedBankAccount> {
    const existingAccount = await IntegrationAccountRepo.getIntegrationAccountById(new Types.ObjectId(accountId));

    if (
      !existingAccount ||
      existingAccount.provider !== IntegrationProvider.Graph ||
      existingAccount.workspaceId.toString() !== workspaceId
    ) {
      throw new ResourceNotFoundError(`Account ${accountId} not found`);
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
      throw new BadRequestError(`User ${userId} not found`);
    }

    const account = await FinancialAccountRepo.getFinancialAccountByWorkspaceIdAndCurrency(
      new Types.ObjectId(workspaceId),
      CurrencyEnum.USD
    );
    if (!account) {
      throw new BadRequestError('No financial account found for workspace');
    }

    const session = await mongoose.startSession();
    session.startTransaction();
    let createResponse;
    let accountDetails;

    try {
      const charge = config.charges.bankAccountCreationCharge / 100;
      const updatedAccount = await FinancialAccountRepo.deductFromFinancialAccount(account._id, charge, session);
      await FinancialAccountTransactionRepo.createTransaction(
        {
          workspaceId: new Types.ObjectId(workspaceId),
          financialAccountId: account._id,
          balanceAfter: updatedAccount?.balance!,
          type: 'debit',
          amount: charge,
          operationType: OperationType.BANK_ACCOUNT_CREATION,
          description: `Creating bank account for user ${existingUser._id} with Graph`
        },
        session
      );
      const requestData = GraphMappers.mapToGraphBankAccount(data, existingUser.providerUserId);
      createResponse = await this.graph.GraphRequests.createAccount(requestData);
      accountDetails = await this.graph.GraphRequests.fetchBankAccount(createResponse.data.id);

      await session.commitTransaction();
    } catch (error) {
      await session.abortTransaction();
      throw error;
    } finally {
      session.endSession();
    }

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
      throw new ResourceNotFoundError(`Account ${accountId} not found`);
    }
    if (!data.accountNumber || !data.bankId) {
      throw new BadRequestError('accountNumber and bankId are required to add a whitelist account');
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
    throw new NotSupportedError('Graph does not support Virtual Accounts');
  }

  createUserAndVirtualAccount(
    workspaceId: string,
    data: UnifiedTypes.CreateVirtualAccountInput
  ): Promise<{ user: UnifiedTypes.UnifiedUser; virtualAccount: UnifiedTypes.UnifiedVirtualAccount }> {
    throw new NotSupportedError('Graph does not support Virtual Accounts');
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

  simulateDepositToVirtualAccount(
    workspaceId: string,
    accountId: string,
    data: any
  ): Promise<HifiBridgeInterfaces.SimulateVirtualAccountDepositRequestData> {
    throw new NotSupportedError('Graph does not support simulateDepositToVirtualAccount operation');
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
      throw new ResourceNotFoundError(`User ${userId} not found`);
    }

    const account = await FinancialAccountRepo.getFinancialAccountByWorkspaceIdAndCurrency(
      new Types.ObjectId(workspaceId),
      CurrencyEnum.USD
    );
    if (!account) {
      throw new BadRequestError('No financial account found for workspace');
    }

    if (existingUser.userType === 'individual') {
      data.person_id = existingUser.providerUserId;
    } else {
      data.business_id = existingUser.providerUserId;
    }

    const session = await mongoose.startSession();
    session.startTransaction();
    let response;

    try {
      if (!data.funding_amount || data.funding_amount <= 0) {
        data.funding_amount = 0;
      }
      const charge = config.charges.virtualCardCreationCharge / 100 + data.funding_amount! / 100;
      const updatedAccount = await FinancialAccountRepo.deductFromFinancialAccount(account._id, charge, session);
      await FinancialAccountTransactionRepo.createTransaction(
        {
          workspaceId: new Types.ObjectId(workspaceId),
          financialAccountId: account._id,
          balanceAfter: updatedAccount?.balance!,
          type: 'debit',
          amount: charge,
          operationType: OperationType.VIRTUAL_ACCOUNT_CREATION,
          description: `Creating virtual account for user ${existingUser._id} with Graph`
        },
        session
      );
      const requestData = GraphMappers.mapToGraphCard(data);
      response = await this.graph.GraphRequests.createCard(requestData);

      await session.commitTransaction();
    } catch (error) {
      await session.abortTransaction();
      throw error;
    } finally {
      session.endSession();
    }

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
      throw new ResourceNotFoundError(`Card ${cardId} not found`);
    }
    return DatabaseMappers.mapDatabaseCardToUnified(existingCard);
  }

  async listCards(workspaceId: string, filters?: UnifiedTypes.ListCardsRequestData): Promise<UnifiedTypes.UnifiedCard[]> {
    const filter = DatabaseMappers.buildCardFilter(workspaceId, IntegrationProvider.Graph, filters);

    const cards = await IntegrationCardRepo.getAllIntegrationCards(filter, {
      limit: filters?.per_page || 100,
      skip: filters?.page || filters?.page === 0 ? (filters.page - 1) * (filters.per_page || 100) : 0,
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
    const account = await FinancialAccountRepo.getFinancialAccountByWorkspaceIdAndCurrency(
      new Types.ObjectId(workspaceId),
      CurrencyEnum.USD
    );
    if (!account) {
      throw new BadRequestError('No financial account found for workspace');
    }

    const session = await mongoose.startSession();
    session.startTransaction();

    try {
      const charge = data.amount / 100;

      const requestData = GraphMappers.mapToGraphFundCard(data, existingCard.providerCardId);
      const updatedAccount = await FinancialAccountRepo.deductFromFinancialAccount(account._id, charge, session);
      await FinancialAccountTransactionRepo.createTransaction(
        {
          workspaceId: new Types.ObjectId(workspaceId),
          financialAccountId: account._id,
          balanceAfter: updatedAccount?.balance!,
          type: 'debit',
          amount: charge,
          operationType: OperationType.CARD_FUNDING,
          description: `Funding virtual card ${existingCard._id} with Graph`
        },
        session
      );
      const response = await this.graph.GraphRequests.fundCard(requestData);

      // CRITICAL: Only proceed if Graph says it actually succeeded
      if (response.status !== 'success' || response.data?.status !== 'successful') {
        throw new Error(`Graph funding failed: ${response.message || 'unknown error'}`);
      }

      const graphTxnId = response.data.id;
      if (!graphTxnId) {
        throw new Error('Graph response missing transaction ID');
      }

      // Prevent duplicate transaction records
      let txn = await IntegrationTransactionRepo.getIntegrationTransactionByProvider(
        existingCard.workspaceId,
        IntegrationProvider.Graph,
        graphTxnId,
        session
      );

      if (txn) {
        // Already processed → safe to commit and return
        await session.commitTransaction();
        return DatabaseMappers.mapDatabaseTransactionToUnified(txn);
      }

      // Update card balance safely
      const cardUpdatePayload = GraphMappers.mapGraphFundResponseToCardUpdate(response.data, existingCard);
      if (cardUpdatePayload.balance?.current == null || Number.isNaN(cardUpdatePayload.balance.current)) {
        delete cardUpdatePayload.balance; // okay only after logging
      }

      await IntegrationCardRepo.updateIntegrationCard(existingCard._id, cardUpdatePayload, session);

      // Create transaction record
      const txnPayload = GraphMappers.mapGraphFundResponseToTransactionPayload(response.data, existingCard, data);

      txn = await IntegrationTransactionRepo.createIntegrationTransaction(txnPayload, session);

      await session.commitTransaction();
      return DatabaseMappers.mapDatabaseTransactionToUnified(txn);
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
    const cardIdObj = new Types.ObjectId(data.cardId);
    const existingCard = await IntegrationCardRepo.getIntegrationCardById(cardIdObj);

    if (
      !existingCard ||
      existingCard.workspaceId.toString() !== workspaceId ||
      existingCard.provider !== IntegrationProvider.Graph
    ) {
      throw new Error(`Card ${data.cardId} not found or access denied`);
    }
    const account = await FinancialAccountRepo.getFinancialAccountByWorkspaceIdAndCurrency(
      new Types.ObjectId(workspaceId),
      CurrencyEnum.USD
    );

    if (!account) {
      throw new BadRequestError('No financial account found for workspace');
    }
    // Optional: fail fast if insufficient balance (if your unified model exposes it)
    if (existingCard.balance?.current != null && data.amount > existingCard.balance.current) {
      throw new Error('Insufficient card balance');
    }

    const requestData = GraphMappers.mapToGraphWithdrawFromCard(data, existingCard.providerCardId);

    const session = await mongoose.startSession();
    session.startTransaction();

    try {
      const amount = data.amount / 100;
      await FinancialAccountRepo.incrementBalance(account._id, amount, session);
      await FinancialAccountTransactionRepo.createTransaction(
        {
          workspaceId: new Types.ObjectId(workspaceId),
          financialAccountId: account._id,
          balanceAfter: (account.balance || 0) + amount,
          type: 'credit',
          amount: amount,
          operationType: OperationType.WITHDRAWAL,
          description: `Withdrawing from virtual card ${existingCard._id} with Graph`
        },
        session
      );
      const response = await this.graph.GraphRequests.withdrawFunds(requestData);

      // CRITICAL: Only proceed if Graph reports actual success
      const isSuccess =
        (response.status === 'success' && response.data?.status === 'completed') || response.data?.status === 'successful';

      if (!isSuccess) {
        throw new Error(`Graph withdrawal failed: ${response.message || 'unknown error'}`);
      }

      const graphTxnId = response.data.id;
      if (!graphTxnId) {
        throw new Error('Graph withdrawal response missing transaction ID');
      }

      // Prevent duplicates (idempotency)
      let txn = await IntegrationTransactionRepo.getIntegrationTransactionByProvider(
        existingCard.workspaceId,
        IntegrationProvider.Graph,
        graphTxnId,
        session
      );

      if (txn) {
        await session.commitTransaction();
        return DatabaseMappers.mapDatabaseTransactionToUnified(txn);
      }

      // Only update card balance on confirmed success
      const cardUpdatePayload = GraphMappers.mapGraphWithdrawResponseToCardUpdate(response.data, existingCard);

      // Validate balance — never silently delete
      if (cardUpdatePayload.balance?.current == null || Number.isNaN(cardUpdatePayload.balance.current)) {
        // Optionally keep old balance or throw
        delete cardUpdatePayload.balance;
      }

      await IntegrationCardRepo.updateIntegrationCard(existingCard._id, cardUpdatePayload, session);

      // Create transaction record
      const txnPayload = GraphMappers.mapGraphWithdrawResponseToTransactionPayload(response.data, existingCard, data);

      txn = await IntegrationTransactionRepo.createIntegrationTransaction(txnPayload, session);

      await session.commitTransaction();
      return DatabaseMappers.mapDatabaseTransactionToUnified(txn);
    } catch (error) {
      await session.abortTransaction();
      throw error; // Let caller handle (e.g., retry, notify user)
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
        throw new ResourceNotFoundError(`Card ${cardId} not found`);
      }

      // Graph API only supports updating mobile and pin, not individual security flags
      // We'll store the security settings in the database and optionally update pin if provided
      // const updateData: GraphInterfaces.UpdateSecureSettingsRequestData = {};

      // Only call Graph API if we have mobile or pin to update
      const response = await this.graph.GraphRequests.updateSecureSettings(card.providerCardId, data);

      if (response.status !== 'success') {
        throw new Error(`Failed to update secure settings: ${response.message}`);
      }

      // Update the card in the database with the security settings
      const secureSettings = {
        mobile: data.mobile,
        pin: data.pin
      };

      const updatePayload = {
        providerData: {
          ...card.providerData,
          mobile: data.mobile ?? card.providerData?.mobile,
          pin: data.pin ?? card.providerData?.pin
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
      throw new ResourceNotFoundError(`Card ${cardId} not found`);
    }

    const account = await FinancialAccountRepo.getFinancialAccountByWorkspaceIdAndCurrency(
      new Types.ObjectId(workspaceId),
      CurrencyEnum.USD
    );
    if (!account) {
      throw new BadRequestError('No financial account found for workspace');
    }
    const card = await this.graph.GraphRequests.fetchCard(existingCard.providerCardId);
    if (!card || !card.data) {
      throw new Error(`Failed to fetch card details from Graph for card ${cardId}`);
    }
    const session = await mongoose.startSession();
    session.startTransaction();

    try {
      const refundAmount = card.data.balance / 100;
      const updatedAccount = await FinancialAccountRepo.incrementBalance(account._id, refundAmount, session);
      await FinancialAccountTransactionRepo.createTransaction(
        {
          workspaceId: new Types.ObjectId(workspaceId),
          financialAccountId: account._id,
          balanceAfter: updatedAccount?.balance!,
          type: 'credit',
          amount: refundAmount,
          operationType: OperationType.CARD_TERMINATION,
          description: `Refund from terminating virtual card ${existingCard._id} with Graph`
        },
        session
      );
      await this.graph.GraphRequests.closeCard(existingCard.providerCardId);

      await session.commitTransaction();
    } catch (error) {
      await session.abortTransaction();
      throw error;
    } finally {
      session.endSession();
    }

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
    throw new Error('Graph does not support Brails wallet endpoints');
  }

  async initializeCollection(workspaceId: string, data: BrailInterfaces.InitializeCollectionRequestData): Promise<any> {
    throw new Error('Graph does not support Brails collections');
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
    const existingAccount = await IntegrationAccountRepo.getIntegrationAccountById(new Types.ObjectId(data.accountId));
    if (
      !existingAccount ||
      existingAccount?.workspaceId.toString() !== workspaceId ||
      existingAccount?.provider !== IntegrationProvider.Graph
    ) {
      throw new ResourceNotFoundError(`Account ${data.accountId} not found in workspace ${workspaceId}`);
    }

    if (existingAccount) {
      data.accountId = existingAccount.providerAccountId;
    }
    const graphData = GraphMappers.mapToGraphPayoutDestination(data);
    const response = await this.graph.GraphRequests.createPayoutDestination(graphData);
    const databaseData = GraphMappers.mapGraphPayoutDestinationToDatabase(
      response,
      existingAccount._id,
      new Types.ObjectId(workspaceId),
      new Types.ObjectId(integrationUserId)
    );

    const databasePayoutDestination = await IntegrationPayoutDestinationRepo.createIntegrationPayoutDestination(databaseData);

    return DatabaseMappers.mapDatabasePayoutDestinationToUnified(databasePayoutDestination);
  }

  async fetchPayoutDestination(workspaceId: string, destinationId: string): Promise<UnifiedTypes.UnifiedPayoutDestination> {
    const response = await IntegrationPayoutDestinationRepo.getIntegrationPayoutDestinationById(
      new Types.ObjectId(destinationId)
    );
    if (!response || response.workspaceId.toString() !== workspaceId || response.provider !== IntegrationProvider.Graph) {
      throw new ResourceNotFoundError(`Payout destination ${destinationId} not found in workspace ${workspaceId}`);
    }
    return DatabaseMappers.mapDatabasePayoutDestinationToUnified(response);
  }

  async listPayoutDestinations(workspaceId: string, userId?: string): Promise<UnifiedTypes.UnifiedPayoutDestination[]> {
    const response = await IntegrationPayoutDestinationRepo.getAllIntegrationPayoutDestinations({
      workspaceId: new Types.ObjectId(workspaceId),
      provider: IntegrationProvider.Graph,
      ...(userId ? { integrationUserId: new Types.ObjectId(userId) } : {})
    });

    return response.map((dest) => DatabaseMappers.mapDatabasePayoutDestinationToUnified(dest));
  }

  async createPayout(
    workspaceId: string,
    integrationUserId: string,
    data: UnifiedTypes.CreatePayoutInput
  ): Promise<{ unifiedPayout: UnifiedTypes.UnifiedPayout; transaction: UnifiedTypes.UnifiedTransaction }> {
    const existingDestination = await IntegrationPayoutDestinationRepo.getIntegrationPayoutDestinationById(
      new Types.ObjectId(data.destinationId)
    );
    if (
      !existingDestination ||
      existingDestination.workspaceId.toString() !== workspaceId ||
      existingDestination.provider !== IntegrationProvider.Graph
    ) {
      throw new ResourceNotFoundError(`Payout destination ${data.destinationId} not found in workspace ${workspaceId}`);
    }

    const account = await FinancialAccountRepo.getFinancialAccountByWorkspaceIdAndCurrency(
      new Types.ObjectId(workspaceId),
      CurrencyEnum.USD
    );

    if (!account) {
      throw new BadRequestError(`Financial account not found for workspace ${workspaceId} and currency USD`);
    }

    data.destinationId = existingDestination.providerDestinationId;
    const graphData = GraphMappers.mapToGraphPayout(data);
    const session = await mongoose.startSession();
    let response: GraphInterfaces.CreatePayoutResponseData | undefined;

    try {
      if (account.balance < (data.amount + config.charges.payoutCharge) / 100) {
        throw new BadRequestError('Insufficient funds in financial account to create payout including charges');
      }

      if (existingDestination.currency !== 'USD') {
        const charge = await convertCurrency(config.integrations.graph.charges.ngnPayoutCharge + data.amount, 'NGN', 'USD');
        if (!charge) {
          throw new BadGatewayError('Failed to convert currency for payout charge');
        }
        await session.withTransaction(async () => {
          const updatedAccount = await FinancialAccountRepo.deductFromFinancialAccount(account._id, charge, session);
          await FinancialAccountTransactionRepo.createTransaction(
            {
              workspaceId: new Types.ObjectId(workspaceId),
              financialAccountId: account._id,
              balanceAfter: updatedAccount?.balance!,
              type: 'debit',
              amount: charge,
              operationType: OperationType.PAYOUT,
              description: `Payout charge for payout to destination ${existingDestination._id} with Graph`
            },
            session
          );
          response = await this.graph.GraphRequests.createPayout(graphData);
        });
      } else {
        await session.withTransaction(async () => {
          const updatedAccount = await FinancialAccountRepo.deductFromFinancialAccount(
            account._id,
            Math.floor(data.amount / 100 + Number(config.charges.payoutCharge)) / 100,
            session
          );
          await FinancialAccountTransactionRepo.createTransaction(
            {
              workspaceId: new Types.ObjectId(workspaceId),
              financialAccountId: account._id,
              balanceAfter: updatedAccount?.balance!,
              type: 'debit',
              amount: Math.floor(data.amount / 100 + Number(config.charges.payoutCharge)) / 100,
              operationType: OperationType.PAYOUT,
              description: `Payout to destination ${existingDestination._id} with Graph`
            },
            session
          );
          response = await this.graph.GraphRequests.createPayout(graphData);
        });
      }
    } catch (error) {
      throw new BadGatewayError(`Failed to create payout: ${(error as Error).message}`);
    } finally {
      await session.endSession();
    }
    if (!response) {
      throw new BadGatewayError('Failed to create payout: No response from Graph');
    }

    const payout = response.data.payout;
    const unifiedPayout = GraphMappers.mapGraphPayoutToUnified(payout);

    // Save transaction to database
    const databaseData = GraphMappers.mapGraphPayoutToDatabaseTransaction(
      response!,
      new Types.ObjectId(workspaceId),
      new Types.ObjectId(integrationUserId)
    );

    const createdTransaction = await IntegrationTransactionRepo.createIntegrationTransaction(databaseData);
    const transaction = DatabaseMappers.mapDatabaseTransactionToUnified(createdTransaction);
    return { unifiedPayout, transaction };
  }

  async fetchPayout(workspaceId: string, payoutId: string): Promise<UnifiedTypes.UnifiedPayout> {
    const response = await this.graph.GraphRequests.fetchPayout(payoutId);
    return GraphMappers.mapGraphPayoutToUnified(response.data);
  }

  async listPayouts(workspaceId: string, filters?: UnifiedTypes.ListPayoutsRequestData): Promise<UnifiedTypes.UnifiedPayout[]> {
    const page = filters?.page ? filters.page : 1;
    const perPage = filters?.per_page ? filters.per_page : 100;

    const payoutTransactions = await IntegrationTransactionRepo.getAllIntegrationTransactions(
      {
        transactionCategory: 'payout',
        workspaceId: new Types.ObjectId(workspaceId),
        provider: IntegrationProvider.Graph
      },
      {
        limit: perPage,
        skip: (page - 1) * perPage,
        sort: { createdAt: -1 }
      }
    );

    const payouts: UnifiedTypes.UnifiedPayout[] = [];

    for (const txn of payoutTransactions) {
      if (txn.providerData?.payout) {
        const payout = GraphMappers.mapGraphPayoutToUnified(txn.providerData.payout);
        payouts.push(payout);
      }
    }

    return payouts;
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
    throw new BadGatewayError('Graph does not have separate offramp creation - use createPayout instead');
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

  async getBeneficiary(workspaceId: string, beneficiaryId: string): Promise<UnifiedTypes.UnifiedBeneficiary> {
    return { id: beneficiaryId } as UnifiedTypes.UnifiedBeneficiary;
  }
  async listBeneficiaries(workspaceId: string, filter: any): Promise<UnifiedTypes.UnifiedBeneficiary[]> {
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

  async listDocuments(entityId: string, workspaceId: string): Promise<UnifiedTypes.UnifiedDocument[]> {
    return [];
  }

  async finalizePayout(workspaceId: string, transactionId: string): Promise<UnifiedTypes.UnifiedPayout> {
    throw new Error('Graph does not support finalizePayout');
  }

  async attachPayoutDocument(payoutId: string, fileBuffer: Buffer, fileName: string, name: string, type: string): Promise<void> {
    throw new Error('Graph does not support attachPayoutDocument');
  }

  async getAllExchangeRates(workspaceId: string): Promise<any> {
    const response = await this.graph.GraphRequests.fetchRates();
    return response;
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

  async uploadFile(file: Express.Multer.File): Promise<HifiBridgeInterfaces.FileUploadResult> {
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
