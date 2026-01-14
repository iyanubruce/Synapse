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
import { IntegrationUserAttributes } from '../../database/models/integrations/user';
import * as BrailInterfaces from '../../interfaces/brails';
import * as UboRepo from '../../database/repositories/integrations/beneficial-owner';
import * as IntegrationAccountRepo from '../../database/repositories/integrations/account';
import * as IntegrationTransactionRepo from '../../database/repositories/integrations/transaction';
import {
  IntegrationPayoutDestinationStatus,
  IntegrationPayoutDestinationType,
  IntegrationTransactionStatus,
  IntegrationTransactionMethod
} from '../../constants/integrations';
import * as IntegrationExchangeRateRepo from '../../database/repositories/integrations/exchange-rate';
import { BadGatewayError, BadRequestError, NotImplementedError, NotSupportedError, ResourceNotFoundError } from '../../errors';
import { IProviderAdapter } from './IProviderAdapter';
import { IntegrationTransactionAttributes } from '../../database/models/integrations/transaction';
import * as FinancialAccountRepo from '../../database/repositories/financial-account';
import { CurrencyEnum } from '../../database/models/financial-account';
import config from '../../config/env';
import { calculateBalanceAfterDeduction } from '../utilities';
import { convertCurrency } from '../../cron/tasks/update-exchange-rates';

export class HifiBridgeAdapter implements IProviderAdapter {
  private hifiBridge: HifiBridgeIntegration;

  constructor() {
    this.hifiBridge = new HifiBridgeIntegration();
  }

  private calculatePayoutFee(
    currency: string,
    amount: number,
    paymentMethod?: string,
    transferType?: string | undefined
  ): number {
    const currencyUpper = currency.toUpperCase();
    const charges = config.integrations.hifiBridge.charges;

    const parseFee = (feeValue: number): { percentage: number; fixedUSD: number } => {
      const feeString = feeValue.toString();
      if (feeString.includes('.')) {
        // It's a percentage
        return { percentage: feeValue, fixedUSD: 0 };
      } else {
        // It's in cents, convert to USD
        return { percentage: 0, fixedUSD: feeValue / 100 };
      }
    };

    let feeConfig: { percentage: number; fixedUSD: number } | null = null;

    switch (currencyUpper) {
      case 'USD':
        feeConfig = parseFee(charges.usdPayoutCharge);
        break;
      case 'EUR':
        feeConfig = parseFee(charges.eurPayoutCharge);
        break;
      case 'COP':
        feeConfig = parseFee(charges.copPayoutCharge);
        break;
      case 'BRL':
        feeConfig = parseFee(charges.brlPayoutCharge);
        break;
      case 'MXN':
        feeConfig = parseFee(charges.mxnPayoutCharge);
        break;
      case 'ARS':
        feeConfig = parseFee(charges.arsPayoutCharge);
        break;
      case 'BWP':
        if (paymentMethod === 'mobile_money') {
          feeConfig = parseFee(charges.bwpPayoutCharge.mobileMoney);
        } else {
          feeConfig = parseFee(charges.bwpPayoutCharge.bankTransfer);
        }
        break;
      case 'KES':
        if (paymentMethod === 'mobile_money') {
          feeConfig = parseFee(charges.kesPayoutCharge.mobileMoney);
        } else {
          feeConfig = parseFee(charges.kesPayoutCharge.bankTransfer);
        }
        break;
      case 'MWK':
        feeConfig = parseFee(charges.mwkPayoutCharge);
        break;
      case 'NGN':
        feeConfig = parseFee(charges.ngnPayoutCharge);
        break;
      case 'RWF':
        feeConfig = parseFee(charges.rwfPayoutCharge);
        break;
      case 'ZAR':
        feeConfig = parseFee(charges.zarPayoutCharge);
        break;
      case 'TZS':
        if (paymentMethod === 'mobile_money') {
          feeConfig = parseFee(charges.tzsPayoutCharge.mobileMoney);
        } else {
          feeConfig = parseFee(charges.tzsPayoutCharge.bankTransfer);
        }
        break;
      case 'ZMW':
        if (paymentMethod === 'mobile_money') {
          feeConfig = parseFee(charges.zmwPayoutCharge.mobileMoney);
        } else {
          feeConfig = parseFee(charges.zmwPayoutCharge.bankTransfer);
        }
        break;
      case 'XOF':
        feeConfig = parseFee(charges.xofPayoutCharge.other);
        break;
      case 'XAF':
        feeConfig = parseFee(charges.xafPayoutCharge);
        break;
      case 'CDF':
        feeConfig = parseFee(charges.cdfPayoutCharge);
        break;
      case 'UGX':
        feeConfig = parseFee(charges.ugxPayoutCharge);
        break;
      default:
        throw new BadRequestError(
          `No fee configuration found for currency ${currencyUpper}` +
            (paymentMethod ? ` with payment method ${paymentMethod}` : '')
        );
    }

    if (!feeConfig) {
      throw new BadRequestError(
        `Failed to parse fee configuration for currency ${currencyUpper}` +
          (paymentMethod ? ` with payment method ${paymentMethod}` : '')
      );
    }

    let fee = 0;

    // Calculate percentage-based fee (applied to the amount)
    if (feeConfig.percentage > 0) {
      if (currencyUpper !== 'USD') {
        const amountInUSD = convertCurrency(amount, currencyUpper, 'USD');
        if (amountInUSD) {
          fee = Number(amountInUSD) * (feeConfig.percentage / 100);
        } else {
          throw new BadGatewayError(`Failed to convert ${currencyUpper} to USD for fee calculation`);
        }
      } else {
        fee = amount * (feeConfig.percentage / 100);
      }
    }

    // Add fixed fee (already in USD)
    if (feeConfig.fixedUSD > 0) {
      fee += feeConfig.fixedUSD;
    }

    // Add base payout charge from config
    fee += config.charges.payoutCharge / 100;

    if (transferType) {
      const tt = transferType.trim().toLowerCase();
      const starterFees: { [key: string]: number } = {
        ach: 1.0,
        fedwire: 20.0,
        pix: 0.12,
        spei: 0.55,
        spi: 1.1,
        transfers: 0.55,
        swift: 20.0,
        sepa: 1.1,
        'bank transfer': 0.0,
        'mobile money': 0.0
      };
      if (Object.prototype.hasOwnProperty.call(starterFees, tt)) {
        fee += starterFees[tt];
      }
    }

    return fee;
  }

  async createUser(data: UnifiedTypes.CreateIndividualUserInput, workspaceId: string): Promise<UnifiedTypes.CreateUserResponse> {
    // Create individual x
    const response = await this.hifiBridge.HifiBridgeRequests.createUser(
      data as unknown as HifiBridgeInterfaces.IndividualUserV2Create
    );
    const databaseUserData = HifiBridgeMappers.mapHifiBridgeToDatabaseUser(
      workspaceId,
      data as unknown as HifiBridgeInterfaces.IndividualUserV2Create,
      response
    );
    const databaseUser = await IntegrationUserRepo.createIntegrationUser(databaseUserData);
    if (!databaseUser) {
      throw new Error('Failed to create individual user in database');
    }
    const unifiedResponse = HifiBridgeMappers.mapHifiBridgeIndividualToUnifiedResponse(response, databaseUser);
    return response as any;
  }
  async createBusiness(
    data: UnifiedTypes.CreateBusinessUserInput,
    workspaceId: string
  ): Promise<UnifiedTypes.CreateBusinessResponse> {
    const response = await this.hifiBridge.HifiBridgeRequests.createUser(
      data as unknown as HifiBridgeInterfaces.BusinessUserV2Create
    );
    const databaseUserData = HifiBridgeMappers.mapHifiBridgeToDatabaseUser(
      workspaceId,
      data as unknown as HifiBridgeInterfaces.BusinessUserV2Create,
      response
    );
    const databaseUser = await IntegrationUserRepo.createIntegrationUser(databaseUserData);
    if (!databaseUser) {
      throw new Error('Failed to create business user in database');
    }
    const unifiedResponse = HifiBridgeMappers.mapHifiBridgeCreatedBusinessToUnifiedResponse(response, databaseUser);
    return response as any;
  }
  async getUser(userId: string, workspaceId: string): Promise<UnifiedTypes.UnifiedUser> {
    const user = await IntegrationUserRepo.getIntegrationUserByProvider(
      new Types.ObjectId(workspaceId),
      IntegrationProvider.HifiBridge,
      userId
    );

    if (!user) {
      throw new BadRequestError(`User ${userId} not found`);
    }
    return user.raw;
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

    return users.map((user) => user.raw);
  }

  async updateUser(
    workspaceId: string,
    userId: string,
    data: Partial<UnifiedTypes.UnifiedUser>
  ): Promise<UnifiedTypes.UnifiedUser> {
    const existingUser = await IntegrationUserRepo.getIntegrationUserByProvider(
      new Types.ObjectId(workspaceId),
      IntegrationProvider.HifiBridge,
      userId
    );

    if (!existingUser) {
      throw new BadRequestError(`User ${userId} not found`);
    }

    const response = await this.hifiBridge.HifiBridgeRequests.updateUser(existingUser.providerUserId, data as unknown as any);
    const unifiedResponse =
      existingUser.userType === 'individual'
        ? HifiBridgeMappers.mapHifiBridgeIndividualToUnifiedResponse(response, existingUser)
        : HifiBridgeMappers.mapHifiBridgeBusinessToUnifiedResponse(response, existingUser);
    const updatePayload = DatabaseMappers.parseUpdatePayload(data, unifiedResponse, existingUser);
    const updatedUser = await IntegrationUserRepo.updateIntegrationUser(existingUser._id, updatePayload);

    if (!updatedUser) {
      throw new Error(`Failed to retrieve updated user ${userId}`);
    }

    return response as any;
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
      return kyc.raw;
    });
    return kycStatuses;
  }
  async retrieveKycInfo(userId: string, workspaceId: string): Promise<HifiBridgeInterfaces.RetrieveKycInfoResponse> {
    const existingUser = await IntegrationUserRepo.getIntegrationUserByProvider(
      new Types.ObjectId(workspaceId),
      IntegrationProvider.HifiBridge,
      userId
    );

    if (!existingUser) {
      throw new ResourceNotFoundError(`User ${userId} not found`);
    }
    const response = await this.hifiBridge.HifiBridgeRequests.retrieveKycInfo(existingUser.providerUserId);
    return response;
  }

  async retrieveKycStatus(
    userId: string,
    rails: HifiBridgeInterfaces.RailsEnum,
    workspaceId: string
  ): Promise<UnifiedTypes.KycStatus> {
    const existingUser = await IntegrationUserRepo.getIntegrationUserByProvider(
      new Types.ObjectId(workspaceId),
      IntegrationProvider.HifiBridge,
      userId
    );

    if (!existingUser) {
      throw new ResourceNotFoundError(`User ${userId} not found`);
    }
    const response = await this.hifiBridge.HifiBridgeRequests.retrieveKycStatus(existingUser.providerUserId, { rails: rails });
    return response;
  }

  async retrieveKycRequirements(
    workspaceId: string,
    userId: string,
    rails: HifiBridgeInterfaces.RailsEnum
  ): Promise<UnifiedTypes.KycRequirements> {
    const existingUser = await IntegrationUserRepo.getIntegrationUserByProvider(
      new Types.ObjectId(workspaceId),
      IntegrationProvider.HifiBridge,
      userId
    );

    if (!existingUser) {
      throw new ResourceNotFoundError(`User ${userId} not found`);
    }
    const response = await this.hifiBridge.HifiBridgeRequests.retrieveKycRequirements(existingUser.providerUserId, rails);
    let unifiedResponse = HifiBridgeMappers.mapHifiBridgeKycRequirementsToUnifiedKycRequirements(response);
    unifiedResponse.userId = userId;
    return unifiedResponse.raw;
  }

  async updateKyc(
    workspaceId: string,
    userId: string,
    data: HifiBridgeInterfaces.IndividualKycUpdate | HifiBridgeInterfaces.BusinessKycUpdate
  ): Promise<any> {
    const existingUser = await IntegrationUserRepo.getIntegrationUserByProvider(
      new Types.ObjectId(workspaceId),
      IntegrationProvider.HifiBridge,
      userId
    );

    if (!existingUser) {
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

    return databaseData?.raw;
  }

  async submitKyc(
    workspaceId: string,
    userId: string,
    data: HifiBridgeInterfaces.SubmitKycRequest
  ): Promise<HifiBridgeInterfaces.SubmitKycResponse> {
    const existingUser = await IntegrationUserRepo.getIntegrationUserByProvider(
      new Types.ObjectId(workspaceId),
      IntegrationProvider.HifiBridge,
      userId
    );

    if (!existingUser) {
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
    const existingUser = await IntegrationUserRepo.getIntegrationUserByProvider(
      new Types.ObjectId(workspaceId),
      IntegrationProvider.HifiBridge,
      userId
    );

    if (!existingUser) {
      throw new ResourceNotFoundError(`User ${userId} not found`);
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
    const existingUser = await IntegrationUserRepo.getIntegrationUserByProvider(
      new Types.ObjectId(workspaceId),
      IntegrationProvider.HifiBridge,
      entityId
    );

    if (!existingUser) {
      throw new BadRequestError(`User ${entityId} not found`);
    }

    console.log('documents', documents);
    // const requestData = documents.map((doc) => HifiBridgeMappers.mapToHifiBridgeDocument(doc));
    const response = await this.hifiBridge.HifiBridgeRequests.addDocuments(
      existingUser.providerUserId,
      documents as unknown as any[]
    );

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
        createdDocuments.push(document.raw);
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
    const existingDocument = await IntegrationKycDocumentRepo.getIntegrationKycDocumentByProvider(
      new Types.ObjectId(workspaceId),
      IntegrationProvider.HifiBridge,
      id
    );
    if (!existingDocument) {
      throw new Error('Document does not exist');
    }

    const user = await IntegrationUserRepo.getIntegrationUserById(existingDocument.integrationUserId);
    // const updateData = HifiBridgeMappers.mapToHifiBridgeDocumentUpdate(data);
    const response = await this.hifiBridge.HifiBridgeRequests.updateDocument(
      user?.providerUserId!,
      existingDocument.providerDocumentId,
      data as unknown as any
    );

    const databaseUpdateData = HifiBridgeMappers.mapHifiBridgeToDatabaseKycDocument(
      response,
      new Types.ObjectId(workspaceId),
      existingDocument.integrationUserId
    );

    const updatedDocument = await IntegrationKycDocumentRepo.updateIntegrationKycDocument(
      existingDocument._id,
      databaseUpdateData
    );
    if (!updatedDocument) {
      throw new Error('Failed to update document in database');
    }
    return updatedDocument.raw;
  }

  async listUbo(workspaceId: string, entityId: string): Promise<UnifiedTypes.UnifiedUbo[]> {
    const existingUser = await IntegrationUserRepo.getIntegrationUserByProvider(
      new Types.ObjectId(workspaceId),
      IntegrationProvider.HifiBridge,
      entityId
    );

    if (!existingUser) {
      throw new BadRequestError(`User ${entityId} not found`);
    }
    const response = await UboRepo.getAllIntegrationBeneficialOwners(existingUser._id);
    if (!response || response.length === 0) {
      return [];
    }
    return response.map((ubo) => ubo.raw);
  }

  async fetchUbo(workspaceId: string, uboId: string): Promise<UnifiedTypes.UnifiedUbo> {
    const existingUbo = await UboRepo.getIntegrationBeneficialOwnerByProvider(
      new Types.ObjectId(workspaceId),
      IntegrationProvider.HifiBridge,
      uboId
    );
    if (!existingUbo) {
      throw new Error(`Ubo ${uboId} not found`);
    }

    return existingUbo.raw;
  }

  async createUbo(workspaceId: string, entityId: string, data: UnifiedTypes.UnifiedUbo): Promise<UnifiedTypes.UnifiedUbo> {
    const existingUser = await IntegrationUserRepo.getIntegrationUserByProvider(
      new Types.ObjectId(workspaceId),
      IntegrationProvider.HifiBridge,
      entityId
    );

    if (!existingUser) {
      throw new BadRequestError(`User ${entityId} not found`);
    }
    if (existingUser.provider !== IntegrationProvider.HifiBridge) {
      throw new ResourceNotFoundError(`User ${entityId} is not a HifiBridge user`);
    }

    const response = await this.hifiBridge.HifiBridgeRequests.addUbo(existingUser.providerUserId, data as any);

    const databaseUboData = HifiBridgeMappers.mapHifiBridgeToDatabaseUbo(
      response,
      new Types.ObjectId(workspaceId),
      existingUser._id
    );

    try {
      const createdUbo = await UboRepo.createIntegrationBeneficialOwner(databaseUboData);
    } catch (error) {
      console.error('Failed to create UBO in database', error);
    }
    return response as any;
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

    const response = await this.hifiBridge.HifiBridgeRequests.updateUbo(
      businessUser.providerUserId,
      existingUbo.providerUboId,
      data as HifiBridgeInterfaces.UboAdd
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

    return updatedUbo.raw;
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
    console.log('listing hifi bridge accounts with data:', data, 'and userId:', userId);
    let existingUserId;
    if (userId) {
      const existingUser = await IntegrationUserRepo.getIntegrationUserByProvider(
        new Types.ObjectId(workspaceId),
        IntegrationProvider.HifiBridge,
        userId
      );
      if (!existingUser) {
        throw new ResourceNotFoundError(`User ${userId} not found`);
      }
      existingUserId = existingUser._id;
    }
    console.log('building filter');

    const filter = DatabaseMappers.buildBankAccountFilter(
      workspaceId,
      IntegrationProvider.HifiBridge,
      data,
      existingUserId?.toString()
    );

    const accounts = await IntegrationAccountRepo.getAllIntegrationAccounts(filter, {
      limit: data.limit || 100,
      skip: data.page ? (data.page - 1) * (data.limit || 100) : 0,
      sort: { createdAt: -1 }
    });
    console.log('accounts retrieved from db', accounts.length);
    return accounts.map((account) => account.raw);
  }

  async getBankAccount(workspaceId: string, accountId: string): Promise<UnifiedTypes.UnifiedBankAccount> {
    const existingAccount = await IntegrationAccountRepo.getIntegrationAccountByProvider(
      new Types.ObjectId(workspaceId),
      IntegrationProvider.HifiBridge,
      accountId
    );
    console.log('existing account', existingAccount);
    if (!existingAccount) {
      throw new ResourceNotFoundError(`Account ${accountId} not found`);
    }
    return existingAccount.raw;
  }
  async createBankAccount(workspaceId: string, userId: string, data: any): Promise<UnifiedTypes.UnifiedBankAccount> {
    console.log('reached');

    const existingUser = await IntegrationUserRepo.getIntegrationUserByProvider(
      new Types.ObjectId(workspaceId),
      IntegrationProvider.HifiBridge,
      userId
    );

    if (!existingUser) {
      throw new ResourceNotFoundError(`User ${userId} not found`);
    }

    const createResponse = await this.hifiBridge.HifiBridgeRequests.createAccount(existingUser.providerUserId, data);

    const accountDetails = await this.hifiBridge.HifiBridgeRequests.retrieveAccount(
      existingUser.providerUserId,
      createResponse.id
    );
    console.log('account details', accountDetails);
    const transferType =
      data.us.transferType ||
      data.fiat.transferType ||
      data.recipient.transferType ||
      data.brazilGlobalNetwork.transferType ||
      data.nigeriaGlobalNetwork.transferType ||
      data.mexicoGlobalNetwork.transferType ||
      data.hongKongGlobalNetwork.transferType ||
      data.singaporeGlobalNetwork.transferType ||
      data.italyGlobalNetwork.transferType ||
      data.spainGlobalNetwork.transferType ||
      data.germanyGlobalNetwork.transferType ||
      data.franceGlobalNetwork.transferType ||
      data.greatBritainGlobalNetwork.transferType ||
      data.lithuaniaGlobalNetwork.transferType ||
      data.netherlandsGlobalNetwork.transferType ||
      data.hungaryGlobalNetwork.transferType ||
      data.greeceGlobalNetwork.transferType ||
      data.austriaGlobalNetwork.transferType ||
      data.irelandGlobalNetwork.transferType ||
      data.portugalGlobalNetwork.transferType ||
      data.denmarkGlobalNetwork.transferType ||
      data.norwayGlobalNetwork.transferType ||
      data.croatiaGlobalNetwork.transferType ||
      data.slovakiaGlobalNetwork.transferType ||
      data.swedenGlobalNetwork.transferType ||
      data.polandGlobalNetwork.transferType ||
      data.sloveniaGlobalNetwork.transferType ||
      data.romaniaGlobalNetwork.transferType ||
      data.finlandGlobalNetwork.transferType ||
      data.latviaGlobalNetwork.transferType ||
      data.czechRepublicGlobalNetwork.transferType ||
      data.serbiaGlobalNetwork.transferType ||
      data.estoniaGlobalNetwork.transferType ||
      data.cyprusGlobalNetwork.transferType ||
      data.japanGlobalNetwork.transferType ||
      data.southAfricaGlobalNetwork.transferType ||
      data.chileGlobalNetwork.transferType ||
      data.belgiumGlobalNetwork.transferType ||
      data.thailandGlobalNetwork.transferType ||
      data.indonesiaGlobalNetwork.transferType ||
      data.bulgariaGlobalNetwork.transferType ||
      data.icelandGlobalNetwork.transferType ||
      data.luxembourgGlobalNetwork.transferType ||
      data.maltaGlobalNetwork.transferType ||
      data.liechtensteinGlobalNetwork.transferType ||
      data.southKoreaGlobalNetwork.transferType ||
      data.taiwanGlobalNetwork.transferType ||
      data.colombiaGlobalNetwork.transferType ||
      data.argentinaGlobalNetwork.transferType ||
      data.kenyaGlobalNetwork.transferType ||
      data.unitedArabEmiratesGlobalNetwork.transferType ||
      undefined;
    const databaseAccountData = HifiBridgeMappers.mapHifiBridgeToDatabaseAccount(
      accountDetails,
      existingUser.workspaceId,
      existingUser._id,
      transferType
    );
    const createdAccount = await IntegrationAccountRepo.createIntegrationAccount(databaseAccountData);
    return createdAccount.raw;
  }

  async deleteBankAccount(workspaceId: string, accountId: string): Promise<void> {
    const existingAccount = await IntegrationAccountRepo.getIntegrationAccountByProvider(
      new Types.ObjectId(workspaceId),
      IntegrationProvider.HifiBridge,
      accountId
    );
    if (!existingAccount) {
      throw new ResourceNotFoundError(`Account ${accountId} not found`);
    }

    const user = await IntegrationUserRepo.getIntegrationUserById(existingAccount.integrationUserId);
    await this.hifiBridge.HifiBridgeRequests.deleteAccount(user?.providerUserId!, existingAccount.providerAccountId);
    await IntegrationAccountRepo.deleteIntegrationAccount(existingAccount._id);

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

    return accounts.map((account) => account.raw);
  }

  async getVirtualAccount(workspaceId: string, accountId: string): Promise<UnifiedTypes.UnifiedVirtualAccount> {
    const existingAccount = await IntegrationAccountRepo.getIntegrationAccountByProvider(
      new Types.ObjectId(workspaceId),
      IntegrationProvider.HifiBridge,
      accountId
    );
    if (!existingAccount) {
      throw new ResourceNotFoundError(`Virtual Account ${accountId} not found`);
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
    let updatedAccount;
    try {
      updatedAccount = await IntegrationAccountRepo.updateIntegrationAccount(existingAccount._id, databaseAccountData);
    } catch (error) {
      console.error('Failed to update virtual account in database', error);
    }
    if (!updatedAccount) {
      updatedAccount = existingAccount;
    }
    return updatedAccount.raw;
  }

  async createVirtualAccount(
    workspaceId: string,
    userId: string,
    data: UnifiedTypes.CreateVirtualAccountInput
  ): Promise<UnifiedTypes.UnifiedVirtualAccount> {
    const existingUser = await IntegrationUserRepo.getIntegrationUserByProvider(
      new Types.ObjectId(workspaceId),
      IntegrationProvider.HifiBridge,
      userId
    );
    if (!existingUser) {
      throw new ResourceNotFoundError(`User ${userId} not found`);
    }
    const account = await FinancialAccountRepo.getFinancialAccountByWorkspaceId(existingUser.workspaceId);
    if (!account) {
      throw new BadRequestError(`Financial account for workspace ${workspaceId} not found`);
    }
    const session = await mongoose.startSession();
    session.startTransaction();
    let createResponse;
    try {
      const charge = config.charges.virtualAccountCreationCharge / 100;
      // Deduct creation fee from financial account
      const deduction = await FinancialAccountRepo.deductFromFinancialAccount(account._id, charge, session);
      createResponse = await this.hifiBridge.HifiBridgeRequests.createVirtualAccount(
        existingUser.providerUserId,
        data as unknown as HifiBridgeInterfaces.CreateVirtualAccountRequestData
      );
      await session.commitTransaction();
    } catch (error) {
      await session.abortTransaction();
      throw error;
    } finally {
      await session.endSession();
    }
    if (!createResponse) {
      throw new BadGatewayError('No Provider response');
    }
    console.log(createResponse, 'create response');
    const databaseAccountData = HifiBridgeMappers.mapHifiBridgeVirtualAccountToDatabaseAccount(
      createResponse.accountInfo,
      existingUser.workspaceId,
      existingUser._id
    );
    const createdAccount = await IntegrationAccountRepo.createIntegrationAccount(databaseAccountData);
    return createdAccount.raw;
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
    const existingAccount = await IntegrationAccountRepo.getIntegrationAccountByProvider(
      new Types.ObjectId(workspaceId),
      IntegrationProvider.HifiBridge,
      accountId
    );

    if (!existingAccount) {
      throw new ResourceNotFoundError(`Virtual Account ${accountId} not found`);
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
    const updatedAccount = await IntegrationAccountRepo.updateIntegrationAccount(existingAccount._id, databaseAccountData);
    if (!updatedAccount) {
      throw new BadGatewayError(`Failed to update Virtual Account ${accountId}`);
    }
    return updatedAccount.raw;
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
    const existingAccount = await IntegrationAccountRepo.getIntegrationAccountByProvider(
      new Types.ObjectId(workspaceId),
      IntegrationProvider.HifiBridge,
      accountId
    );
    if (!existingAccount) {
      throw new ResourceNotFoundError(`Virtual Account ${accountId} not found`);
    }
    const user = await IntegrationUserRepo.getIntegrationUserById(existingAccount.integrationUserId);
    console.log(user);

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
    const existingUser = await IntegrationUserRepo.getIntegrationUserByProvider(
      new Types.ObjectId(workspaceId),
      IntegrationProvider.HifiBridge,
      userId
    );
    if (!existingUser) {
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

    return response as any;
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
    const existingUser = await IntegrationUserRepo.getIntegrationUserByProvider(
      new Types.ObjectId(workspaceId),
      IntegrationProvider.HifiBridge,
      userId
    );
    if (!existingUser) {
      throw new ResourceNotFoundError(`User ${userId} not found`);
    }

    const response = await this.hifiBridge.HifiBridgeRequests.retrieveExternalWallet(
      existingUser.providerUserId,
      externalWalletId
    );

    return response as any;
  }

  async addWallets(workspaceId: string, userId: string, chains: string[]): Promise<UnifiedTypes.UnifiedUser> {
    const existingUser = await IntegrationUserRepo.getIntegrationUserByProvider(
      new Types.ObjectId(workspaceId),
      IntegrationProvider.HifiBridge,
      userId
    );

    if (
      !existingUser ||
      existingUser.workspaceId.toString() !== workspaceId ||
      existingUser.provider !== IntegrationProvider.HifiBridge
    ) {
      throw new ResourceNotFoundError(`User ${userId} not found`);
    }

    const response = await this.hifiBridge.HifiBridgeRequests.addWallets(existingUser.providerUserId, {
      chains: chains as any[]
    });

    // Update database with new wallet information
    const updateData: Partial<IntegrationUserAttributes> = {
      wallets: response.wallets,
      raw: response
    };

    const updatedUser = await IntegrationUserRepo.updateIntegrationUser(existingUser._id, updateData);
    if (!updatedUser) {
      throw new BadGatewayError('Failed to update user in database');
    }

    return updatedUser.raw;
  }

  async createExternalWallet(
    workspaceId: string,
    userId: string,
    data: { address: string; chain: string; name: string; referenceId: string }
  ): Promise<UnifiedTypes.UnifiedExternalWallet> {
    const existingUser = await IntegrationUserRepo.getIntegrationUserByProvider(
      new Types.ObjectId(workspaceId),
      IntegrationProvider.HifiBridge,
      userId
    );
    if (!existingUser) {
      throw new ResourceNotFoundError(`User ${userId} not found`);
    }

    const response = await this.hifiBridge.HifiBridgeRequests.createExternalWallet(existingUser.providerUserId, data as any);

    return response as any;
  }

  async listWalletDeposits(
    workspaceId: string,
    userId: string,
    filters: UnifiedTypes.ListWalletDepositsRequestData
  ): Promise<UnifiedTypes.UnifiedWalletDeposit[]> {
    const existingUser = await IntegrationUserRepo.getIntegrationUserByProvider(
      new Types.ObjectId(workspaceId),
      IntegrationProvider.HifiBridge,
      userId
    );
    if (!existingUser) {
      throw new ResourceNotFoundError(`User ${userId} not found`);
    }

    const response = await this.hifiBridge.HifiBridgeRequests.listWalletDeposits(existingUser.providerUserId, filters as any);

    return response as any;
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
    const dbFilter: Partial<IntegrationTransactionAttributes> = {
      workspaceId: workspaceObjectId,
      provider: IntegrationProvider.HifiBridge
    };

    // Apply transaction category filter
    if (filters?.transactionCategory && filters.transactionCategory !== 'all') {
      dbFilter.transactionCategory = filters.transactionCategory as IntegrationTransactionCategory;
    }

    // Apply additional filters
    if (filters?.status) dbFilter.status = filters.status as IntegrationTransactionStatus;
    if (filters?.currency) dbFilter.currency = filters.currency;
    if (filters?.transactionType) dbFilter.transactionType = filters.transactionType as IntegrationTransactionType;
    if (filters?.userId) {
      // Find the integration user to filter by
      const integrationUser = await IntegrationUserRepo.getOneIntegrationUser({
        workspaceId: workspaceObjectId,
        provider: IntegrationProvider.HifiBridge,
        providerUserId: filters.userId
      });
      if (integrationUser) {
        dbFilter.integrationUserId = integrationUser._id;
      }
    }

    // Apply date filters
    if (filters?.createdAfter || filters?.from) {
      dbFilter.createdAt = { ...(dbFilter.createdAt as any), $gte: new Date(filters.createdAfter || filters.from!) };
    }
    if (filters?.createdBefore || filters?.to) {
      dbFilter.createdAt = { ...(dbFilter.createdAt as any), $lte: new Date(filters.createdBefore || filters.to!) };
    }

    console.log('dbFilter for transactions', dbFilter);

    // Fetch from database
    const dbTransactions = await IntegrationTransactionRepo.getAllIntegrationTransactions(dbFilter, {
      limit: filters?.limit || filters?.perPage || 100,
      skip: filters?.skip || ((filters?.page || 1) - 1) * (filters?.perPage || 100)
    });

    // Map to unified format
    console.log('dbTransactions retrieved', dbTransactions);
    return dbTransactions.map((tx) => {
      if (
        dbFilter.transactionCategory === IntegrationTransactionCategory.BatchCryptoTransfer ||
        dbFilter.transactionCategory === IntegrationTransactionCategory.CryptoTransfer
      ) {
        return tx.raw;
      } else {
        HifiBridgeMappers.mapDatabaseTransactionToUnified(tx);
      }
    });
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

    return dbTransaction.transactionCategory === IntegrationTransactionCategory.BatchCryptoTransfer ||
      dbTransaction.transactionCategory === IntegrationTransactionCategory.CryptoTransfer
      ? dbTransaction.raw
      : HifiBridgeMappers.mapDatabaseTransactionToUnified(dbTransaction);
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

    return response as any;
  }

  async createBatchCryptoTransfer(
    workspaceId: string,
    data: UnifiedTypes.CreateBatchCryptoTransferInput
  ): Promise<UnifiedTypes.UnifiedTransaction> {
    const workspaceObjectId = new Types.ObjectId(workspaceId);
    console.log('data received for batch transfer', data);
    const response = await this.hifiBridge.HifiBridgeRequests.createBatchCryptoTransfer(
      data as HifiBridgeInterfaces.CreateBatchCryptoTransferRequestData
    );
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

    const databaseTransaction = await IntegrationTransactionRepo.createIntegrationTransaction(dbTransactionPayload);

    return response as any;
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
    return transactions.map((tx) => tx.raw);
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

    return transaction.raw;
  }

  async createBridgingRequest(workspaceId: string, data: UnifiedTypes.CreateBridgingRequestInput): Promise<any> {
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
    return response;
  }

  async acceptBridgingRequest(workspaceId: string, transferId: string): Promise<UnifiedTypes.UnifiedBridgingRequest> {
    const existingTransaction = await IntegrationTransactionRepo.getOneIntegrationTransaction({
      providerTransactionId: transferId,
      transactionCategory: IntegrationTransactionCategory.BridgingRequest,
      workspaceId: new Types.ObjectId(workspaceId)
    });
    if (!existingTransaction) {
      throw new ResourceNotFoundError(`Bridging request ${transferId} not found`);
    }
    const response = await this.hifiBridge.HifiBridgeRequests.acceptBridgingRequest(transferId);
    const unifiedResponse = HifiBridgeMappers.mapHifiBridgeBridgingRequestToUnified(response);
    const databaseData = HifiBridgeMappers.mapHifiBridgeBridgingRequestToDatabase(response, new Types.ObjectId(workspaceId));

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

  async createSwap(workspaceId: string, data: UnifiedTypes.CreateSwapInput): Promise<any> {
    const response = await this.hifiBridge.HifiBridgeRequests.createSwap(data);
    const unifiedResponse = HifiBridgeMappers.mapHifiBridgeSwapToUnified(response);
    const databaseData = HifiBridgeMappers.mapHifiBridgeSwapToDatabase(response, new Types.ObjectId(workspaceId));

    await IntegrationTransactionRepo.createIntegrationTransaction(databaseData as any);
    return response;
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
    const offramps = await IntegrationTransactionRepo.getAllIntegrationTransactions(queryFilter, {
      limit: filters?.limit || filters?.perPage || 100,
      skip: filters?.skip || ((filters?.page || 1) - 1) * (filters?.perPage || 100)
    });

    console.log(`Fetched ${offramps.length} offramps from DB`);
    return offramps.map((offramp) => offramp.raw);
  }

  async retrieveOfframp(workspaceId: string, transferId: string): Promise<UnifiedTypes.UnifiedPayout> {
    const response = await this.hifiBridge.HifiBridgeRequests.retrieveOfframp(transferId);
    return response as any;
  }

  //Offramps
  async retrieveOfframpRate(data: UnifiedTypes.RetrieveOfframpRateInput): Promise<UnifiedTypes.UnifiedOfframpRate> {
    console.log('Retrieving offramp rate with data:', data);

    const response = await this.hifiBridge.HifiBridgeRequests.retrieveOfframpRate(data as any);
    return response as any;
  }

  async createOfframp(
    workspaceId: string,
    integrationUserId: string,
    data: UnifiedTypes.CreatePayoutInput
  ): Promise<UnifiedTypes.UnifiedPayout> {
    const existingUser = await IntegrationUserRepo.getIntegrationUserByProvider(
      new Types.ObjectId(workspaceId),
      IntegrationProvider.HifiBridge,
      data.source?.userId!
    );
    const existingDestinationUser = await IntegrationUserRepo.getIntegrationUserByProvider(
      new Types.ObjectId(workspaceId),
      IntegrationProvider.HifiBridge,
      data.destination?.userId!
    );

    const existingOfframpAccount = await IntegrationAccountRepo.getIntegrationAccountByProvider(
      new Types.ObjectId(workspaceId),
      IntegrationProvider.HifiBridge,
      data.destination?.accountId!
    );
    if (!existingOfframpAccount) {
      throw new ResourceNotFoundError(`Offramp Account ${data.destination?.accountId} not found`);
    }
    if (!existingDestinationUser) {
      throw new ResourceNotFoundError(`Destination User ${data.destination?.userId} not found`);
    }

    if (!data.source?.externalWalletId) {
      if (!existingUser) {
        throw new ResourceNotFoundError(
          `user ${data.source?.userId} does not exist a valid user Id or external Id must be provided`
        );
      }
    }

    const account = await FinancialAccountRepo.getFinancialAccountByWorkspaceIdAndCurrency(
      new Types.ObjectId(workspaceId),
      CurrencyEnum.USD
    );
    if (!account) {
      throw new BadRequestError(`Financial account not found for workspace ${workspaceId} and currency USD`);
    }
    const hifiData = HifiBridgeMappers.mapToHifiBridgeOfframp(data);
    let response;
    const session = await mongoose.startSession();

    try {
      const sourceAmount = data.source.amount;
      const destinationAmount = data.destination!.amount;
      const amount = sourceAmount || destinationAmount;
      if (!data.destination?.currency) {
        throw new BadRequestError('Destination currency must be provided');
      }
      const currency = data.destination!.currency?.toUpperCase();
      if (!amount) {
        throw new BadRequestError('Either source amount or destination amount must be provided');
      }

      const paymentMethod =
        currency === 'BWP' || currency === 'KES' || currency === 'TZS' || currency === 'ZMW' ? 'mobile_money' : undefined;

      const charge = this.calculatePayoutFee(currency!, amount, paymentMethod, existingOfframpAccount.providerData?.transferType);

      console.log('charge', charge);

      if (account.balance < charge) {
        throw new BadRequestError('Insufficient funds in financial account to create payout including charges');
      }

      await session.withTransaction(async () => {
        await FinancialAccountRepo.deductFromFinancialAccount(account._id, charge, session);
        response = await this.hifiBridge.HifiBridgeRequests.createOfframp(hifiData);
      });
    } catch (error) {
      throw error;
    } finally {
      session.endSession();
    }
    console.log('Offramp created with response:', response);
    const unifiedResponse = HifiBridgeMappers.mapHifiBridgeOfframpToUnified(response!);

    // Save to database
    const databaseData = HifiBridgeMappers.mapHifiBridgeOfframpToDatabaseTransaction(
      response!,
      new Types.ObjectId(workspaceId),
      new Types.ObjectId(integrationUserId)
    );
    const transaction = await IntegrationTransactionRepo.createIntegrationTransaction(databaseData);
    console.log('Created offramp transaction in DB:', transaction.raw);
    return response as any;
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
    return await this.hifiBridge.HifiBridgeRequests.generateTosLink(data as HifiBridgeInterfaces.ToSLink);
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
