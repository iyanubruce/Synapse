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
  IntegrationTransactionType,
  IntegrationTransactionStatus,
  IntegrationTransactionMethod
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
import * as IntegrationBeneficiaryRepo from '../../database/repositories/integrations/beneficial-owner';
import { BadGatewayError, BadRequestError, NotImplementedError, NotSupportedError, ResourceNotFoundError } from '../../errors';
import { IProviderAdapter } from './IProviderAdapter';
import { IntegrationTransactionAttributes } from '../../database/models/integrations/transaction';
import * as FinancialAccountRepo from '../../database/repositories/financial-account';
import { CurrencyEnum } from '../../database/models/financial-account';
import config from '../../config/env';
import { convertCurrency } from '../../cron/tasks/update-exchange-rates';
import * as FinancialAccountTransactionRepo from '../../database/repositories/transaction';
import { OperationType } from '../../constants/financial-account-transactions';
export class BrailsAdapter implements IProviderAdapter {
  private brails: BrailIntegration;

  constructor() {
    this.brails = new BrailIntegration();
  }

  private async calculatePayoutFee(
    amountInSubunits: number,
    currency?: string,
    destinationType?: 'INDIVIDUAL' | 'BUSINESS',
    sourceType?: 'CUSTOMER' | 'BUSINESS',
    channel?: string
  ): Promise<{ fee: number; usdAmount: number }> {
    const currencyUpper = currency ? currency.toUpperCase() : 'USD';
    const charges = config.integrations.brails.charges;
    const amount = amountInSubunits / 100;

    let fee = 0;
    const getRoutingType = (): string => {
      if (!destinationType || !sourceType) return 'c2c';

      const dest = destinationType.toUpperCase();
      const src = sourceType.toUpperCase();

      if (dest === 'BUSINESS' && src === 'BUSINESS') return 'b2b';
      if (dest === 'INDIVIDUAL' && src === 'CUSTOMER') return 'c2c';
      if (dest === 'INDIVIDUAL' && src === 'BUSINESS') return 'b2c';
      if (dest === 'BUSINESS' && src === 'CUSTOMER') return 'c2b';

      // Default fallback
      return 'c2c';
    };

    // Fiat Payout - Local currency payouts (UGX, KES, NGN)
    if (currencyUpper === 'UGX') {
      // Uganda Shilling - fixed fee in UGX
      const feeInUGX = charges.fiatPayout.uganda;
      const feeInUSD = await convertCurrency(feeInUGX, 'UGX', 'USD');

      if (feeInUSD) {
        fee = Number(feeInUSD);
      } else {
        throw new BadGatewayError('Failed to convert UGX fee to USD for fee calculation');
      }
    } else if (currencyUpper === 'KES') {
      // Kenya Shilling - fixed fee in KES
      const feeInKES = charges.fiatPayout.kenya;
      const feeInUSD = await convertCurrency(feeInKES, 'KES', 'USD');
      if (feeInUSD) {
        fee = Number(feeInUSD);
      } else {
        throw new BadGatewayError('Failed to convert KES fee to USD for fee calculation');
      }
    } else if (currencyUpper === 'NGN') {
      // Nigeria Naira - tiered pricing
      const amountInNGN = amount;
      if (amountInNGN) {
        const feeInNGN =
          Number(amountInNGN) < 1000000 ? charges.fiatPayout.nigeria.lessThan1M : charges.fiatPayout.nigeria.above1M;

        const feeInUSD = await convertCurrency(feeInNGN, 'NGN', 'USD');
        if (feeInUSD) {
          fee = Number(feeInUSD);
        } else {
          throw new BadGatewayError('Failed to convert NGN fee to USD for fee calculation');
        }
      } else {
        throw new BadGatewayError('Failed to convert amount to NGN for fee calculation');
      }
    }
    // USD to Fiat Payout
    else if (currencyUpper === 'USD') {
      const routing = getRoutingType();

      if (channel === 'swift') {
        const { swift } = charges.usdPayout;
        if (amount < 15000) {
          fee = swift.lessThan15k;
        } else {
          fee = amount * (swift.above15k / 100);
        }
      } else if (channel === 'china') {
        fee = amount * (charges.usdPayout.china / 100);
      } else if (channel === 'hongKong') {
        fee = amount * (charges.usdPayout.hongKong / 100);
      } else if (channel === 'unitedStates') {
        fee = amount * (charges.usdPayout.unitedStates / 100);
      } else {
        // Default USD payout, no specific fee
        fee = amount * (charges.usdPayout.swift.above15k / 100);
      }
    }
    // USD to Fiat payouts by country
    else {
      const routing = getRoutingType();

      // Australia - AUD
      if (currencyUpper === 'AUD') {
        const { australia } = charges.usdFiatPayout;
        if (routing === 'b2b') {
          fee = australia.b2b;
        } else if (routing === 'b2c') {
          fee = australia.b2c;
        } else {
          fee = australia.c2c;
        }
      }
      // China - CNY (sourceType here indicates payment method for China)
      else if (currencyUpper === 'CNY') {
        const { china } = charges.usdFiatPayout;
        // For China, sourceType can indicate payment method (wechatPay, aliPay, or bank)
        if (channel === 'wechatPay') {
          fee = china.wechatPay;
        } else if (channel === 'aliPay') {
          fee = china.aliPay;
        } else {
          fee = china.bankAccount;
        }
      }
      // Hong Kong - CNY (uses routing type)
      else if (currencyUpper === 'HKD' && sourceType === ('CNY' as any)) {
        const { hongKongCNY } = charges.usdFiatPayout;
        if (routing === 'b2b') {
          fee = hongKongCNY.b2b;
        } else if (routing === 'b2c') {
          fee = hongKongCNY.b2c;
        } else {
          fee = hongKongCNY.c2c;
        }
      }
      // Hong Kong - HKD
      else if (currencyUpper === 'HKD') {
        const { hongKongHKD } = charges.usdFiatPayout;
        if (routing === 'b2b') {
          fee = hongKongHKD.b2b;
        } else if (routing === 'b2c') {
          fee = hongKongHKD.b2c;
        } else {
          fee = hongKongHKD.c2c;
        }
      }
      // South Africa - ZAR
      else if (currencyUpper === 'ZAR') {
        const { southAfrica } = charges.usdFiatPayout;
        if (routing === 'b2b') {
          fee = southAfrica.b2b;
        } else if (routing === 'b2c') {
          fee = southAfrica.b2c;
        } else {
          fee = southAfrica.c2c;
        }
      }
      // South Korea - KRW
      else if (currencyUpper === 'KRW') {
        const { southKorea } = charges.usdFiatPayout;
        if (routing === 'b2b') {
          fee = southKorea.b2b;
        } else if (routing === 'b2c') {
          fee = southKorea.b2c;
        } else {
          fee = southKorea.c2c;
        }
      }
      // UK - GBP
      else if (currencyUpper === 'GBP') {
        const { ukGBP } = charges.usdFiatPayout;
        if (routing === 'b2b') {
          fee = ukGBP.b2b;
        } else if (routing === 'b2c') {
          fee = ukGBP.b2c;
        } else {
          fee = ukGBP.c2c;
        }
      }
      // SEPA - EUR
      else if (currencyUpper === 'EUR') {
        const { sepaEUR } = charges.usdFiatPayout;
        if (routing === 'b2b') {
          fee = sepaEUR.b2b;
        } else if (routing === 'b2c') {
          fee = sepaEUR.b2c;
        } else {
          fee = sepaEUR.c2c;
        }
      }
      // Singapore - SGD
      else if (currencyUpper === 'SGD') {
        const { singapore } = charges.usdFiatPayout;
        if (routing === 'b2b') {
          fee = singapore.b2b;
        } else if (routing === 'b2c') {
          fee = singapore.b2c;
        } else if (routing === 'c2b') {
          fee = singapore.c2b;
        } else {
          fee = singapore.c2c;
        }
      }
      // India - INR
      else if (currencyUpper === 'INR') {
        const { india } = charges.usdFiatPayout;
        if (routing === 'b2b') {
          fee = india.b2b;
        } else if (routing === 'b2c') {
          fee = india.b2c;
        } else if (routing === 'c2b') {
          fee = india.c2b;
        } else {
          fee = india.c2c;
        }
      }
      // UAE - AED
      else if (currencyUpper === 'AED') {
        const { uae } = charges.usdFiatPayout;
        if (routing === 'b2b') {
          fee = uae.b2b;
        } else if (routing === 'b2c') {
          fee = uae.b2c;
        } else if (routing === 'c2b') {
          fee = uae.c2b;
        } else {
          fee = uae.c2c;
        }
      }
      // Uganda - USD to UGX (fixed fee for Uganda)
      else if (sourceType === ('uganda' as any) || (currencyUpper === 'UGX' && destinationType)) {
        fee = charges.usdFiatPayout.uganda;
      }
      // Free countries check - return 0 fee
      else if (charges.usdFiatPayout.freeCountries.includes(currencyUpper)) {
        fee = 0;
      } else {
        throw new BadRequestError(
          `No fee configuration found for currency ${currencyUpper}` +
            (destinationType ? ` with destination type ${destinationType}` : '')
        );
      }
    }
    const usdAmount = await convertCurrency(amount, currencyUpper, 'USD');
    if (usdAmount === null) {
      throw new BadGatewayError('Failed to convert amount to USD for payout fee calculation');
    }
    fee += config.charges.payoutCharge / 100;
    return { fee, usdAmount: Number(usdAmount.toFixed(2)) };
  }
  async createUser(data: UnifiedTypes.CreateIndividualUserInput, workspaceId: string): Promise<UnifiedTypes.CreateUserResponse> {
    const requestData = BrailMappers.mapToBrailIndividualUser(data);
    const response = await this.brails.BrailRequests.createCustomer(requestData);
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
    return BrailMappers.mapBrailIndividualToUnifiedResponse(response, databaseUser);
  }

  async createBusiness(
    data: UnifiedTypes.CreateBusinessUserInput,
    workspaceId: string
  ): Promise<UnifiedTypes.CreateBusinessResponse> {
    throw new NotSupportedError('Brails Does not support Businesses');
  }

  async getUser(userId: string, workspaceId: string): Promise<UnifiedTypes.UnifiedUser> {
    const user = await IntegrationUserRepo.getIntegrationUserById(userId);

    if (!user || user.workspaceId.toString() !== workspaceId || user.provider !== IntegrationProvider.Brails) {
      throw new BadRequestError(`User ${userId} not found`);
    }

    return DatabaseMappers.mapDatabaseUserToUnified(user);
  }

  async listUsers(workspaceId: string, filters?: any): Promise<UnifiedTypes.UnifiedUser[]> {
    const { limit, skip, sort, ...rest } = filters || {};
    const users = await IntegrationUserRepo.getAllIntegrationUsers(
      {
        workspaceId: workspaceId,
        provider: IntegrationProvider.Brails,
        ...rest
      },
      {
        limit: limit || 100,
        skip: skip || 0,
        sort: sort || { createdAt: -1 }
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

    if (!existingUser) {
      throw new BadRequestError(`User ${userId} not found`);
    }

    const updateData = BrailMappers.mapToBrailUserUpdate(data);
    const response = await this.brails.BrailRequests.updateCustomer(userId, updateData);
    const unifiedResponse = BrailMappers.mapBrailUpdateToUnifiedResponse(response);
    const updatePayload = DatabaseMappers.parseUpdatePayload(data, unifiedResponse, existingUser);
    await IntegrationUserRepo.updateIntegrationUser(existingUser._id, updatePayload);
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
    throw new NotSupportedError('Brails does not provide list all KycStatus functionality');
  }
  retrieveKycInfo(userId: string, workspaceId: string): Promise<HifiBridgeInterfaces.RetrieveKycInfoResponse> {
    throw new NotSupportedError('Brails does not provide Retrieve KycInfo functionality');
  }
  retrieveKycStatus(userId: string, rails: HifiBridgeInterfaces.RailsEnum, workspaceId: string): Promise<UnifiedTypes.KycStatus> {
    throw new NotSupportedError('Brails does not provide Retrieve KycStatus functionality');
  }

  retrieveKycRequirements(
    workspaceId: string,
    userId: string,
    rails: HifiBridgeInterfaces.RailsEnum
  ): Promise<UnifiedTypes.KycRequirements> {
    throw new NotSupportedError('Brails does not provide Retrieve KycRequirements functionality');
  }

  updateKyc(
    workspaceId: string,
    userId: string,
    data: HifiBridgeInterfaces.IndividualKycUpdate | HifiBridgeInterfaces.BusinessKycUpdate
  ): Promise<HifiBridgeInterfaces.RetrieveKycInfoResponse> {
    throw new NotSupportedError('Brails does not provide Update Kyc functionality');
  }

  submitKyc(
    workspaceId: string,
    userId: string,
    data: HifiBridgeInterfaces.SubmitKycRequest
  ): Promise<HifiBridgeInterfaces.SubmitKycResponse> {
    throw new NotSupportedError('Brails does not provide Submit Kyc functionality');
  }

  async getSupportedCountries(): Promise<BrailInterfaces.GetSupportedCountriesResponseData> {
    const response = await this.brails.BrailRequests.getSupportedCountries();
    return response;
  }

  async getCountryRequirements(countryCode: string): Promise<BrailInterfaces.GetCountryRequirementsResponseData> {
    const response = await this.brails.BrailRequests.getCountryRequirements(countryCode);
    return response;
  }
  generateKycLink(
    workspaceId: string,
    userId: string,
    data: HifiBridgeInterfaces.KycLinkForUnlockingRails
  ): Promise<HifiBridgeInterfaces.KycLinkObject> {
    throw new NotSupportedError('Brails does not support KYC link generation');
  }
  async upgradePersonKyc(
    workspaceId: string,
    userId: string,
    data: GraphInterfaces.UpgradePersonKycRequestData
  ): Promise<UnifiedTypes.UnifiedUser> {
    throw new NotSupportedError('Brails does not support Upgrade Person Kyc functionality');
  }

  async listAllDocuments(entityId: string): Promise<UnifiedTypes.UnifiedDocument[]> {
    throw new NotSupportedError('Brails does not support documents');
  }

  async retrieveDocument(documentId: string, entityId: string): Promise<UnifiedTypes.UnifiedDocument> {
    throw new NotSupportedError('Brails does not support documents');
  }

  async createDocument(
    workspaceId: string,
    entityId: string,
    data: UnifiedTypes.CreateDocumentInput
  ): Promise<UnifiedTypes.UnifiedDocument> {
    throw new NotSupportedError('Brails does not support document uploads');
  }
  async createMultipleDocuments(
    workspaceId: string,
    entityId: string,
    documents: UnifiedTypes.CreateDocumentInput[]
  ): Promise<UnifiedTypes.UnifiedDocument[]> {
    throw new NotSupportedError('Brails does not support document uploads');
  }
  async updateDocument(
    workspaceId: string,
    id: string,
    data: Partial<UnifiedTypes.UnifiedDocument>
  ): Promise<UnifiedTypes.UnifiedDocument> {
    throw new NotSupportedError('Brails does not support documents');
  }

  async listUbo(workspaceId: string, entityId: string): Promise<UnifiedTypes.UnifiedUbo[]> {
    throw new NotSupportedError('Brails does not support UBOS');
  }

  async fetchUbo(workspaceId: string, uboId: string): Promise<UnifiedTypes.UnifiedUbo> {
    throw new NotSupportedError('Brails does not support UBOS');
  }

  createUbo(workspaceId: string, entityId: string, data: UnifiedTypes.UnifiedUbo): Promise<UnifiedTypes.UnifiedUbo> {
    throw new NotSupportedError('Brails does not support UBOS');
  }

  async updateUbo(workspaceId: string, uboId: string, data: Partial<UnifiedTypes.UnifiedUbo>): Promise<UnifiedTypes.UnifiedUbo> {
    throw new NotSupportedError('Brails does not support UBOS');
  }

  deleteUbo(workspaceId: string, uboId: string): Promise<void> {
    throw new NotSupportedError('Brails does not support UBOS');
  }

  deleteDocument(workspaceId: string, documentId: string): Promise<void> {
    throw new NotSupportedError('Brails does not support documents');
  }

  listBankAccounts(
    workspaceId: string,
    data: UnifiedTypes.ListBankAccountsRequestData,
    userId?: string
  ): Promise<UnifiedTypes.UnifiedBankAccount[]> {
    throw new NotSupportedError('Brails does not support bank accounts');
  }

  getBankAccount(workspaceId: string, accountId: string): Promise<UnifiedTypes.UnifiedBankAccount> {
    throw new NotSupportedError('Brails does not support bank accounts');
  }
  async createBankAccount(workspaceId: string, userId: string, data: any): Promise<UnifiedTypes.UnifiedBankAccount> {
    throw new NotSupportedError('Brails does not support bank account creation');
  }

  deleteBankAccount(workspaceId: string, accountId: string): Promise<void> {
    throw new NotSupportedError('Brails does not support bank accounts');
  }

  //Onramps
  createOnramp(
    workspaceId: string,
    data: HifiBridgeInterfaces.CreateOnrampRequestData
  ): Promise<HifiBridgeInterfaces.OnrampResponseData> {
    throw new BadGatewayError('Brails provider does not support on-ramps');
  }

  updateBankAccount(
    workspaceId: string,
    accountId: string,
    data: Partial<UnifiedTypes.UnifiedBankAccount>
  ): Promise<UnifiedTypes.UnifiedBankAccount> {
    throw new NotSupportedError('Brails does not support bank accounts');
  }

  addWhitelistAccount(
    workspaceId: string,
    accountId: string,
    data: UnifiedTypes.AddWhitelistAccountsInput
  ): Promise<UnifiedTypes.UnifiedBankAccount> {
    throw new NotSupportedError('Brails does not support whitelist accounts');
  }

  listWhitelistAccounts(workspaceId: string, accountId: string): Promise<UnifiedTypes.WhitelistAccount[]> {
    throw new NotSupportedError('Brails does not support whitelist accounts');
  }

  removeWhitelistAccount(workspaceId: string, accountId: string, whitelistAccountId: string): Promise<void> {
    throw new NotSupportedError('Brails does not support whitelist accounts');
  }

  clearWhitelistAccounts(workspaceId: string, accountId: string): Promise<void> {
    throw new NotSupportedError('Brails does not support whitelist accounts');
  }

  resolveBankAccount(
    data: GraphInterfaces.ResolveBankAccountRequestData
  ): Promise<GraphInterfaces.ResolveBankAccountResponseData> {
    throw new NotSupportedError('Brails does not support bank account resolution');
  }

  async getAllVirtualAccounts(
    workspaceId: string,
    filters?: UnifiedTypes.ListVirtualAccountsRequestData
  ): Promise<UnifiedTypes.UnifiedVirtualAccount[]> {
    const filter = DatabaseMappers.buildVirtualAccountFilter(workspaceId, IntegrationProvider.Brails, filters);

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
      existingAccount.provider !== IntegrationProvider.Brails ||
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
    throw new NotSupportedError(
      'Brails requires creating a user along with the virtual account. Please use createUserAndVirtualAccount method.'
    );
  }

  async createUserAndVirtualAccount(
    workspaceId: string,
    data: UnifiedTypes.CreateVirtualAccountInput
  ): Promise<{ user: UnifiedTypes.UnifiedUser; virtualAccount: UnifiedTypes.UnifiedVirtualAccount }> {
    const account = await FinancialAccountRepo.getFinancialAccountByWorkspaceIdAndCurrency(
      new Types.ObjectId(workspaceId),
      CurrencyEnum.USD
    );
    if (!account) {
      throw new BadRequestError('No financial account found for workspace');
    }

    const requestData = BrailMappers.mapToBrailVirtualAccount(data);
    const session = await mongoose.startSession();
    session.startTransaction();
    try {
      const charge = config.charges.virtualAccountCreationCharge / 100;
      const updatedAccount = await FinancialAccountRepo.deductFromFinancialAccount(account._id, charge, session);
      await FinancialAccountTransactionRepo.createTransaction(
        {
          workspaceId: new Types.ObjectId(workspaceId),
          financialAccountId: account._id,
          balanceAfter: updatedAccount?.balance!,
          type: 'debit',
          amount: charge,
          operationType: OperationType.VIRTUAL_ACCOUNT_CREATION,
          description: `Charge for creating Brails virtual account`
        },
        session
      );
      const response = await this.brails.BrailRequests.createVirtualAccount(requestData);
      const virtualAccountUser = await this.brails.BrailRequests.getCustomer(response.data.customerId);
      const databaseUserData = BrailMappers.mapBrailsGetCustomerToDatabaseUser(workspaceId, virtualAccountUser);
      const databaseUser = await IntegrationUserRepo.createIntegrationUser(databaseUserData, session);
      if (!databaseUser) {
        throw new Error('Failed to create individual user in database');
      }
      const databaseAccountData = BrailMappers.mapBrailToDatabaseVirtualAccount(
        response,
        new Types.ObjectId(workspaceId),
        databaseUser._id
      );
      const createdAccount = await IntegrationAccountRepo.createIntegrationAccount(databaseAccountData, session);

      await session.commitTransaction();

      return {
        user: DatabaseMappers.mapDatabaseUserToUnified(databaseUser),
        virtualAccount: DatabaseMappers.mapDatabaseAccountToUnifiedVirtualAccount(createdAccount)
      };
    } catch (error) {
      await session.abortTransaction();
      throw error;
    } finally {
      session.endSession();
    }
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

  simulateDepositToVirtualAccount(
    workspaceId: string,
    accountId: string,
    data: any
  ): Promise<HifiBridgeInterfaces.SimulateVirtualAccountDepositRequestData> {
    throw new NotSupportedError('Brails does not support simulateDepositToVirtualAccount operation');
  }

  async getAllVirtualAccountTransactions(
    workspaceId: string,
    data: UnifiedTypes.ListVirtualAccountTransactionsRequestData
  ): Promise<UnifiedTypes.UnifiedVirtualAccountTransaction[]> {
    const filter = DatabaseMappers.buildVirtualAccountTransactionsFilter(workspaceId, IntegrationProvider.Brails, data);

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
      existingUser.provider !== IntegrationProvider.Brails
    ) {
      throw new Error(`User ${userId} not found`);
    }
    const requestData = BrailMappers.mapToBrailCard(data);
    const account = await FinancialAccountRepo.getFinancialAccountByWorkspaceIdAndCurrency(
      new Types.ObjectId(workspaceId),
      CurrencyEnum.USD
    );
    if (!account) {
      throw new BadRequestError('No financial account found for workspace to fund card creation');
    }
    let response;
    const session = await mongoose.startSession();
    session.startTransaction();
    if (!data.amount || Number(data.amount) < 200) {
      throw new BadRequestError('Minimum amount to fund card is $2.00');
    }
    try {
      let fundCharge = 0;
      if (data.amount > 100000) {
        fundCharge = (Number(config.integrations.brails.charges.virtualCard.topUpAbove100) / 100) * data.amount;
      } else {
        fundCharge = Number(config.integrations.brails.charges.virtualCard.topUpBelow100);
      }
      const charge = config.integrations.brails.charges.virtualCard.creation + config.charges.virtualAccountCreationCharge / 100;
      const updatedAccount = await FinancialAccountRepo.deductFromFinancialAccount(account._id, charge + fundCharge, session);
      await FinancialAccountTransactionRepo.createTransaction(
        {
          workspaceId: new Types.ObjectId(workspaceId),
          financialAccountId: account._id,
          type: 'debit',
          amount: charge,
          operationType: OperationType.CARD_CREATION,
          balanceAfter: updatedAccount?.balance!,
          description: 'Charge for creating Brails card'
        },
        session
      );
      response = await this.brails.BrailRequests.createCard(requestData);
      await session.commitTransaction();
    } catch (error) {
      await session.abortTransaction();
      throw error;
    } finally {
      session.endSession();
    }

    if (!response) {
      throw new BadGatewayError('Failed to create card with Brails');
    }
    const databaseCardData = BrailMappers.mapBrailToDatabaseCard(
      response,
      existingUser.workspaceId,
      existingUser._id,
      Number(data.amount)
    );
    const createdCard = await IntegrationCardRepo.createIntegrationCard(databaseCardData);
    return DatabaseMappers.mapDatabaseCardToUnified(createdCard);
  }

  async getCard(workspaceId: string, cardId: string): Promise<UnifiedTypes.UnifiedCard> {
    const existingCard = await IntegrationCardRepo.getIntegrationCardById(new Types.ObjectId(cardId));
    if (
      !existingCard ||
      existingCard.provider !== IntegrationProvider.Brails ||
      existingCard.workspaceId.toString() !== workspaceId
    ) {
      throw new ResourceNotFoundError(`Card ${cardId} not found`);
    }

    return DatabaseMappers.mapDatabaseCardToUnified(existingCard);
  }

  async listCards(workspaceId: string, filters?: UnifiedTypes.ListCardsRequestData): Promise<UnifiedTypes.UnifiedCard[]> {
    const filter = DatabaseMappers.buildCardFilter(workspaceId, IntegrationProvider.Brails, filters);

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
      existingCard.provider !== IntegrationProvider.Brails
    ) {
      throw new BadRequestError(`Card ${data.cardId} not found`);
    }
    const account = await FinancialAccountRepo.getFinancialAccountByWorkspaceIdAndCurrency(
      new Types.ObjectId(workspaceId),
      CurrencyEnum.USD
    );
    if (!account) {
      throw new BadRequestError('No financial Account for workspace Id');
    }
    const session = await mongoose.startSession();
    session.startTransaction();
    try {
      const requestData = BrailMappers.mapToBrailFundCard(data, existingCard.providerCardId);
      const accountSession = await mongoose.startSession();
      accountSession.startTransaction();
      let response;
      try {
        const brailTopUpCardCharge =
          data.amount < 100
            ? config.integrations.brails.charges.virtualCard.topUpBelow100
            : config.integrations.brails.charges.virtualCard.topUpAbove100;
        const charge = brailTopUpCardCharge + requestData.amount;
        const updatedAccount = await FinancialAccountRepo.deductFromFinancialAccount(account?._id, charge, accountSession);
        await FinancialAccountTransactionRepo.createTransaction(
          {
            workspaceId: new Types.ObjectId(workspaceId),
            financialAccountId: account!._id,
            balanceAfter: updatedAccount?.balance!,
            type: 'debit',
            amount: charge,
            operationType: OperationType.CARD_FUNDING,
            description: `Funding card ${existingCard._id} with Brails`
          },
          accountSession
        );
        response = await this.brails.BrailRequests.topUpCard(requestData);
        await accountSession.commitTransaction();
      } catch (error) {
        await accountSession.abortTransaction();
        throw error;
      } finally {
        await accountSession.endSession();
      }

      if (!response) {
        throw new BadGatewayError('Failed to fund card');
      }

      const cardData = await this.brails.BrailRequests.fetchCard(existingCard.providerCardId);
      const existingTxn = await IntegrationTransactionRepo.getIntegrationTransactionByProvider(
        existingCard.workspaceId,
        IntegrationProvider.Brails,
        response.data.id,
        session
      );

      const cardUpdatePayload = BrailMappers.mapBrailFundResponseToCardUpdate(cardData.data, existingCard);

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
          IntegrationProvider.Brails,
          response.data.id
        );
      }

      if (!resultingTxn) {
        // Last resort: return updated card mapped to unified card
        const finalCard = await IntegrationCardRepo.getIntegrationCardById(existingCard._id);
        if (!finalCard) {
          throw new ResourceNotFoundError('Failed to retrieve updated card after top-up');
        }
        return DatabaseMappers.mapDatabaseCardToUnified(finalCard) as any;
      }

      return DatabaseMappers.mapDatabaseTransactionToUnified(resultingTxn as any) as any;
    } catch (error) {
      await session.abortTransaction();
      throw error;
    } finally {
      await session.endSession();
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
      existingCard.provider !== IntegrationProvider.Brails
    ) {
      throw new Error(`Card ${data.cardId} not found`);
    }

    const requestData = BrailMappers.mapToBrailWithdrawFromCard(data, existingCard.providerCardId);

    const session = await mongoose.startSession();
    session.startTransaction();
    try {
      const response = await this.brails.BrailRequests.withdrawFromCard(requestData);
      const cardData = await this.brails.BrailRequests.fetchCard(existingCard.providerCardId);
      const existingTxn = await IntegrationTransactionRepo.getIntegrationTransactionByProvider(
        existingCard.workspaceId,
        IntegrationProvider.Brails,
        response.data.id,
        session
      );

      const cardUpdatePayload = BrailMappers.mapBrailFundResponseToCardUpdate(cardData.data, existingCard);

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
          IntegrationProvider.Brails,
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
      await session.endSession();
    }
  }

  async freezeCard(workspaceId: string, cardId: string): Promise<UnifiedTypes.UnifiedCard> {
    const existingCard = await IntegrationCardRepo.getIntegrationCardById(new Types.ObjectId(cardId));
    if (
      !existingCard ||
      existingCard.provider !== IntegrationProvider.Brails ||
      existingCard.workspaceId.toString() !== workspaceId
    ) {
      throw new ResourceNotFoundError(`Card ${cardId} not found`);
    }

    const response = await this.brails.BrailRequests.freezeCard({ cardId: existingCard.providerCardId });
    const updatedCard = await IntegrationCardRepo.updateIntegrationCard(existingCard._id, {
      status: IntegrationCardStatus.Frozen
    });

    if (!updatedCard) {
      throw new BadGatewayError(`Failed to update card ${cardId}`);
    }

    return DatabaseMappers.mapDatabaseCardToUnified(updatedCard);
  }
  async unfreezeCard(workspaceId: string, cardId: string): Promise<UnifiedTypes.UnifiedCard> {
    const existingCard = await IntegrationCardRepo.getIntegrationCardById(new Types.ObjectId(cardId));
    if (
      !existingCard ||
      existingCard.provider !== IntegrationProvider.Brails ||
      existingCard.workspaceId.toString() !== workspaceId
    ) {
      throw new ResourceNotFoundError(`Card ${cardId} not found`);
    }

    const response = await this.brails.BrailRequests.unfreezeCard({ cardId: existingCard.providerCardId });
    const updatedCard = await IntegrationCardRepo.updateIntegrationCard(existingCard._id, {
      status: IntegrationCardStatus.Active
    });

    if (!updatedCard) {
      throw new BadGatewayError(`Failed to update card ${cardId}`);
    }

    return DatabaseMappers.mapDatabaseCardToUnified(updatedCard);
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
      existingCard.provider !== IntegrationProvider.Brails
    ) {
      throw new ResourceNotFoundError(`Card ${cardId} not found`);
    }

    await this.brails.BrailRequests.terminateCard({ cardId: existingCard.providerCardId });

    await IntegrationCardRepo.deleteIntegrationCard(existingCard._id);
  }
  async listCardUsers(workspaceId: string): Promise<UnifiedTypes.UnifiedCardUser[]> {
    const cardUsers = await IntegrationUserRepo.getAllIntegrationUsers(
      {
        workspaceId,
        provider: IntegrationProvider.Brails,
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
    // Map the unified input to Brails's format
    const brailsData: BrailInterfaces.RegisterVirtualCardUserRequestData = {
      customerEmail: data.customerEmail,
      idNumber: data.idNumber,
      idType: data.idType,
      firstName: data.firstName,
      lastName: data.lastName,
      phoneNumber: data.phoneNumber,
      city: data.city,
      state: data.state,
      country: data.country,
      zipCode: data.zipCode,
      line1: data.line1,
      houseNumber: data.houseNumber,
      ...(data.houseName ? { houseName: data.houseName } : {}),
      idImage: data.idImage,
      bvn: data.bvn,
      userPhoto: data.userPhoto,
      dateOfBirth: data.dateOfBirth,
      cardBrand: data.cardBrand
    };

    // Call Brails API
    const response = await this.brails.BrailRequests.registerVirtualCardUser(brailsData);
    if (!response.status) {
      throw new Error(`Failed to register virtual card user: ${response.message}`);
    }

    // Save card user to database
    const cardUserData: Partial<IntegrationUserAttributes> = {
      workspaceId: new Types.ObjectId(workspaceId),
      provider: IntegrationProvider.Brails,
      providerUserId: response.data.customerId,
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
      isActive: response.data.kycPassed,
      isDeleted: false,
      raw: {
        ...response.data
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

    if (!cardUser || cardUser.workspaceId.toString() !== workspaceId || cardUser.provider !== IntegrationProvider.Brails) {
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
    const response = await this.brails.BrailRequests.getWallets();
    return response;
  }

  async initializeCollection(workspaceId: string, data: BrailInterfaces.InitializeCollectionRequestData): Promise<any> {
    const response = await this.brails.BrailRequests.initializeCollection(data);
    return response;
  }

  async getAllTransactions(
    workspaceId: string,
    filters?: UnifiedTypes.ListTransactionsRequestData
  ): Promise<UnifiedTypes.UnifiedTransaction[]> {
    const workspaceObjectId = new Types.ObjectId(workspaceId);

    // Build database filter
    const dbFilter: Partial<IntegrationTransactionAttributes> = {
      workspaceId: workspaceObjectId,
      provider: IntegrationProvider.Brails
    };

    // Apply transaction category filter
    if (filters?.transactionCategory && filters.transactionCategory !== 'all') {
      dbFilter.transactionCategory = filters.transactionCategory as IntegrationTransactionCategory;
    }

    // Apply additional filters
    if (filters?.status) dbFilter.status = filters.status as IntegrationTransactionStatus;
    if (filters?.currency) dbFilter.currency = filters.currency;
    if (filters?.transactionType) dbFilter.transactionType = filters.transactionType as IntegrationTransactionType;
    if (filters?.cardId) {
      IntegrationCardRepo.getIntegrationCardById(new Types.ObjectId(filters.cardId)).then((card) => {
        if (card) {
          dbFilter.integrationCardId = card._id;
        }
      });
    }

    const createdAtFilter: any = {};

    if (filters?.createdAfter || filters?.from) {
      createdAtFilter.$gte = new Date(filters.createdAfter ?? filters.from!);
    }

    if (filters?.createdBefore || filters?.to) {
      createdAtFilter.$lte = new Date(filters.createdBefore ?? filters.to!);
    }

    if (Object.keys(createdAtFilter).length > 0) {
      dbFilter.createdAt = createdAtFilter;
    }
    if (filters?.method) {
      dbFilter.transactionMethod = filters.method as IntegrationTransactionMethod;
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
    const dbTransaction = await IntegrationTransactionRepo.getIntegrationTransactionById(transactionId);

    if (
      !dbTransaction ||
      dbTransaction.workspaceId.toString() !== workspaceId ||
      dbTransaction.provider !== IntegrationProvider.Brails
    ) {
      throw new ResourceNotFoundError(`Transaction ${transactionId} not found`);
    }

    return BrailMappers.mapDatabaseTransactionToUnified(dbTransaction);
  }

  async createCryptoTransfer(
    workspaceId: string,
    data: UnifiedTypes.CreateCryptoTransferInput
  ): Promise<UnifiedTypes.UnifiedTransaction> {
    throw new Error('Brails does not support crypto transfers');
  }

  async createBatchCryptoTransfer(
    workspaceId: string,
    data: UnifiedTypes.CreateBatchCryptoTransferInput
  ): Promise<UnifiedTypes.UnifiedTransaction> {
    throw new Error('Brails does not support batch crypto transfers');
  }

  // BRIDGING REQUESTS
  async listBridgingRequests(
    workspaceId: string,
    filters?: UnifiedTypes.ListBridgingRequestsRequestData
  ): Promise<UnifiedTypes.UnifiedBridgingRequest[]> {
    throw new Error('Brails does not support bridging requests');
  }

  async retrieveBridgingRequest(workspaceId: string, transferId: string): Promise<UnifiedTypes.UnifiedBridgingRequest> {
    throw new Error('Brails does not support bridging requests');
  }

  async createBridgingRequest(
    workspaceId: string,
    data: UnifiedTypes.CreateBridgingRequestInput
  ): Promise<UnifiedTypes.UnifiedBridgingRequest> {
    throw new Error('Brails does not support bridging requests');
  }

  async acceptBridgingRequest(workspaceId: string, transferId: string): Promise<UnifiedTypes.UnifiedBridgingRequest> {
    throw new Error('Brails does not support bridging requests');
  }

  // SWAPS
  async listSwaps(workspaceId: string, filters?: UnifiedTypes.ListSwapsRequestData): Promise<UnifiedTypes.UnifiedSwap[]> {
    const query: any = {
      workspaceId: new Types.ObjectId(workspaceId),
      provider: IntegrationProvider.Brails,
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
      provider: IntegrationProvider.Brails,
      providerTransactionId: swapId,
      transactionCategory: IntegrationTransactionCategory.Swap
    });

    if (!transaction) {
      throw new Error(`Swap ${swapId} not found`);
    }

    return BrailMappers.mapDatabaseSwapToUnified(transaction);
  }

  async createSwap(workspaceId: string, data: UnifiedTypes.CreateSwapInput): Promise<UnifiedTypes.UnifiedSwap> {
    throw new Error('Brails uses initializeSwap instead of createSwap');
  }

  async acceptSwap(workspaceId: string, swapId: string): Promise<UnifiedTypes.UnifiedSwap> {
    throw new Error('Brails uses finalizeSwap instead of acceptSwap');
  }

  async initializeSwap(workspaceId: string, data: UnifiedTypes.InitializeSwapInput): Promise<UnifiedTypes.UnifiedSwap> {
    const brailsData: BrailInterfaces.InitializeSwapRequestData = {
      sourceCurrency: data.sourceCurrency,
      amount: data.amount,
      targetCurrency: data.targetCurrency
    };

    const response = await this.brails.BrailRequests.initializeSwap(brailsData);
    const unifiedResponse = BrailMappers.mapBrailSwapToUnified(response);
    const databaseData = BrailMappers.mapBrailSwapToDatabase(response, new Types.ObjectId(workspaceId));

    await IntegrationTransactionRepo.createIntegrationTransaction(databaseData as any);
    return unifiedResponse;
  }

  async finalizeSwap(workspaceId: string, swapId: string): Promise<UnifiedTypes.UnifiedSwap> {
    const response = await this.brails.BrailRequests.finalizeSwap(swapId);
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

  async addBeneficiary(workspaceId: string, data: UnifiedTypes.CreateBeneficiaryInput): Promise<UnifiedTypes.UnifiedBeneficiary> {
    const response = await this.brails.BrailRequests.addBeneficiary(data as unknown as BrailInterfaces.AddBeneficiaryRequestData);

    const databaseData = BrailMappers.mapBrailBeneficiaryToDatabase(response, new Types.ObjectId(workspaceId));
    const databaseBeneficiary = await IntegrationPayoutDestinationRepo.createIntegrationPayoutDestination(databaseData);
    return DatabaseMappers.mapDatabaseBeneficiaryToUnified(databaseBeneficiary);
  }

  async getBeneficiary(workspaceId: string, beneficiaryId: string): Promise<UnifiedTypes.UnifiedBeneficiary> {
    const existingBeneficiary = await IntegrationPayoutDestinationRepo.getIntegrationPayoutDestinationById(
      new Types.ObjectId(beneficiaryId)
    );
    if (
      !existingBeneficiary ||
      existingBeneficiary.provider !== IntegrationProvider.Brails ||
      existingBeneficiary.workspaceId.toString() !== workspaceId
    ) {
      throw new ResourceNotFoundError(`Beneficiary ${beneficiaryId} not found`);
    }
    return DatabaseMappers.mapDatabaseBeneficiaryToUnified(existingBeneficiary);
  }

  async listBeneficiaries(workspaceId: string, filter: any): Promise<UnifiedTypes.UnifiedBeneficiary[]> {
    const beneficiaries = await IntegrationPayoutDestinationRepo.getAllIntegrationPayoutDestinations(
      {
        workspaceId: new Types.ObjectId(workspaceId),
        provider: IntegrationProvider.Brails
      },
      {
        limit: Number(filter.limit) || 100,
        skip: Number(filter.skip) || 0,
        sort: { createdAt: -1 }
      }
    );

    return beneficiaries.map((beneficiary) => DatabaseMappers.mapDatabaseBeneficiaryToUnified(beneficiary));
  }

  async listSupportedBanks(country: string, currency: string): Promise<UnifiedTypes.UnifiedSupportedBank[]> {
    const response = await this.brails.BrailRequests.listSupportedBanks(country, currency);
    if (!response.data || !Array.isArray(response.data)) {
      return [];
    }
    return response.data.map(BrailMappers.mapBrailSupportedBankToUnified);
  }

  async createPayout(
    workspaceId: string,
    integrationUserId: string,
    data: UnifiedTypes.CreatePayoutInput
  ): Promise<UnifiedTypes.UnifiedPayout> {
    if (!data.beneficiaryId) {
      throw new BadRequestError('beneficiaryId is required for Brails payouts');
    }
    const existingDestination = await IntegrationPayoutDestinationRepo.getIntegrationPayoutDestinationById(data.beneficiaryId);
    if (
      !existingDestination ||
      existingDestination.workspaceId.toString() !== workspaceId ||
      existingDestination.provider !== IntegrationProvider.Brails
    ) {
      throw new ResourceNotFoundError(`Beneficiary ${data.beneficiaryId} not found`);
    }

    // Get financial account for fee deduction
    const account = await FinancialAccountRepo.getFinancialAccountByWorkspaceIdAndCurrency(
      new Types.ObjectId(workspaceId),
      CurrencyEnum.USD
    );

    if (!account) {
      throw new BadRequestError(`Financial account not found for workspace ${workspaceId} and currency USD`);
    }

    data.beneficiaryId = existingDestination.providerDestinationId;
    const brailsData = BrailMappers.mapToBrailPayout(data);

    let response;
    const session = await mongoose.startSession();
    try {
      const currency = existingDestination.currency;
      const amount = data.amount;

      let destinationType: 'INDIVIDUAL' | 'BUSINESS' | undefined;
      let sourceType: 'CUSTOMER' | 'BUSINESS' | undefined;

      const beneficiaryType = existingDestination.raw?.destination?.type;
      if (beneficiaryType) {
      }

      // For now, default to CUSTOMER to INDIVIDUAL (c2c) unless specified
      if (!existingDestination.providerData) {
        existingDestination.providerData = {};
      }
      destinationType = existingDestination.providerData.destinationType || 'INDIVIDUAL'; // Most payouts are to individuals
      sourceType = existingDestination.providerData.senderType || 'BUSINESS';
      const channel = existingDestination.providerData.channel || undefined;

      // Most payouts are from customers
      const { fee, usdAmount } = await this.calculatePayoutFee(amount, currency, destinationType, sourceType, channel);

      if (account.balance < fee + usdAmount) {
        throw new BadRequestError('Insufficient funds in financial account to create payout including charges');
      }

      await session.withTransaction(async () => {
        const updatedAccount = await FinancialAccountRepo.deductFromFinancialAccount(account._id, fee + usdAmount, session);
        await FinancialAccountTransactionRepo.createTransaction(
          {
            workspaceId: new Types.ObjectId(workspaceId),
            financialAccountId: account._id,
            balanceAfter: updatedAccount?.balance!,
            type: 'debit',
            amount: fee + usdAmount,
            operationType: OperationType.PAYOUT,
            description: `Creating payout to beneficiary ${existingDestination._id} with Brails`
          },
          session
        );
        response = await this.brails.BrailRequests.initiatePayout(brailsData);
      });
    } catch (error) {
      throw new BadGatewayError(`Failed to create payout: ${(error as Error).message}`);
    } finally {
      await session.endSession();
    }

    const unifiedResponse = BrailMappers.mapBrailInitiatePayoutToUnified(response!);

    // Save to database
    const databaseData = BrailMappers.mapBrailPayoutToDatabaseTransaction(
      response!,
      new Types.ObjectId(workspaceId)
      // new Types.ObjectId(integrationUserId)
    );
    const databaseResponse = await IntegrationTransactionRepo.createIntegrationTransaction(databaseData);
    unifiedResponse.id = databaseResponse._id.toString();

    return unifiedResponse;
  }

  async finalizePayout(workspaceId: string, transactionId: string): Promise<UnifiedTypes.UnifiedPayout> {
    const payoutTransaction = await IntegrationTransactionRepo.getIntegrationTransactionById(new Types.ObjectId(transactionId));
    if (
      !payoutTransaction ||
      payoutTransaction.workspaceId.toString() !== workspaceId ||
      payoutTransaction.provider !== IntegrationProvider.Brails
    ) {
      throw new ResourceNotFoundError(`Payout transaction ${transactionId} not found`);
    }
    const response = await this.brails.BrailRequests.finalizePayout(payoutTransaction.providerTransactionId);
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

    unifiedResponse.id = payoutTransaction._id.toString();

    return unifiedResponse;
  }

  async attachPayoutDocument(payoutId: string, fileBuffer: Buffer, fileName: string, name: string, type: string): Promise<void> {
    await this.brails.BrailRequests.attachPayoutDocument(payoutId, fileBuffer, fileName, name, type);
  }

  async fetchPayout(workspaceId: string, transactionId: string): Promise<UnifiedTypes.UnifiedPayout> {
    const response = await this.brails.BrailRequests.getTransaction(transactionId);

    // Map Brails transaction to unified payout
    return {
      id: response.data.id,
      provider: IntegrationProvider.Brails,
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
    const dbFilter = DatabaseMappers.buildPayoutFilter(workspaceId, IntegrationProvider.Brails, filters);
    const transactions = await IntegrationTransactionRepo.getAllIntegrationTransactions(dbFilter, {
      limit: filters?.limit || filters?.perPage || 100,
      skip: filters?.skip || ((filters?.page || 1) - 1) * (filters?.perPage || 100)
    });

    return transactions.map(DatabaseMappers.mapDatabaseTransactionToUnifiedPayout);
  }

  async getAllExchangeRates(workspaceId: string): Promise<UnifiedTypes.UnifiedExchangeRates> {
    const response = await this.brails.BrailRequests.getAllExchangeRates();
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
    const response = await this.brails.BrailRequests.getExchangeRateByCurrency(fromCurrency);
    return BrailMappers.mapBrailExchangeRateToUnified(fromCurrency, response.data);
  }

  // Brails doesn't have separate payout destinations - uses beneficiaries
  async createPayoutDestination(
    workspaceId: string,
    integrationUserId: string,
    data: UnifiedTypes.CreatePayoutDestinationInput
  ): Promise<UnifiedTypes.UnifiedPayoutDestination> {
    throw new Error('Brails uses beneficiaries instead of payout destinations. Use addBeneficiary instead.');
  }

  async listPayoutDestinations(workspaceId: string, userId?: string): Promise<UnifiedTypes.UnifiedPayoutDestination[]> {
    throw new Error('Brails uses beneficiaries instead of payout destinations. Use listBeneficiaries instead.');
  }

  async fetchPayoutDestination(workspaceId: string, destinationId: string): Promise<UnifiedTypes.UnifiedPayoutDestination> {
    throw new Error('Brails uses beneficiaries instead of payout destinations. Use getBeneficiary instead.');
  }

  // Brails doesn't have offramp endpoints - these delegate to payout methods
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

  async listDocuments(entityId: string, workspaceId: string): Promise<UnifiedTypes.UnifiedDocument[]> {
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

  async uploadFile(file: Express.Multer.File): Promise<HifiBridgeInterfaces.FileUploadResult> {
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
