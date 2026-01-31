import * as IntegrationBankAccountRepo from '../../database/repositories/integrations/account';
import * as IntegrationCardRepo from '../../database/repositories/integrations/card';
import * as DatabaseMappers from '../mappers/database';
import * as BrailsMappers from '../mappers/brails';
import logger from '../../utils/logger';
import {
  IntegrationCardStatus,
  IntegrationPayoutDestinationStatus,
  IntegrationProvider,
  IntegrationTransactionCategory,
  IntegrationTransactionMethod,
  IntegrationTransactionStatus,
  IntegrationTransactionType
} from '../../constants/integrations';
import mongoose from 'mongoose';
import * as IntegrationTransactionRepo from '../../database/repositories/integrations/transaction';
import { IntegrationTransactionAttributes } from '../../database/models/integrations/transaction';
import BrailIntegration from '../../integrations/brails';
import BrailSandBoxIntegration from '../../integrations/sandbox/brails';
import * as IntegrationUserRepo from '../../database/repositories/integrations/user';
import * as IntegrationPayoutDestinationRepo from '../../database/repositories/integrations/payout-destination';
import * as FinancialAccountRepo from '../../database/repositories/financial-account';
import config from '../../config/env';
import { fi } from 'zod/v4/locales';

const brailIntegration = new BrailIntegration();

interface BrailWebhookEvent {
  updatedAt?: string;
  event: string;
  data: any;
}

interface WebhookHandler {
  (data: any): Promise<any>;
}

const eventHandlers: Record<string, WebhookHandler> = {
  'transaction.deposit.success': handleTransactionDepositSuccess,
  'virtualcard.created.failed': handleVirtualCardCreatedFailed,
  'virtualcard.created.success': handleVirtualCardCreatedSuccess,
  'virtualcard.topup.success': handleVirtualCardTopupSuccess,
  'virtualcard.topup.failed': handleVirtualCardTopupFailed,
  'virtualcard.withdrawal.success': handleVirtualCardWithdrawalSuccess,
  'virtualcard.withdrawal.failed': handleVirtualCardWithdrawalFailed,
  'virtualcard.transaction.debit': handleVirtualCardTransactionDebit,
  'virtualcard.transaction.reversed': handleVirtualCardTransactionReversed,
  'virtualcard.transaction.declined': handleVirtualCardTransactionDeclined,
  'virtualcard.transaction.declined.frozen': handleVirtualCardTransactionDeclinedFrozen,
  'virtualcard.transaction.declined.terminated': handleVirtualCardTransactionDeclinedTerminated,
  'virtualcard.transaction.authorization.failed': handleVirtualCardTransactionAuthorizationFailed,
  'virtualcard.transaction.crossborder': handleVirtualCardTransactionCrossborder,
  'virtualcard.user.kyc.success': handleVirtualCardUserKycSuccess,
  'virtualcard.user.kyc.failed': handleVirtualCardUserKycFailed,
  'virtualcard.transaction.terminated.refund': handleVirtualCardTransactionTerminatedRefund,
  'beneficiary.status.changed': handleBeneficiaryStatusChanged,
  'beneficiary.status.pending': handleBeneficiaryStatusPending,
  'beneficiary.status.success': handleBeneficiaryStatusSuccess,
  'payout.transfer.success': handlePayoutTransferSuccess,
  'payout.transfer.failed': handlePayoutTransferFailed
};

export async function handleBrailWebhookEvent(eventData: BrailWebhookEvent): Promise<any> {
  const { event, data } = eventData;
  const handler = eventHandlers[event];

  if (handler) {
    return await handler(data);
  } else {
    logger.info(`No handler found for Brail event type: ${event}`);
  }
}

interface TransactionDepositData {
  id: string;
  fees: string;
  action: string;
  amount: string;
  status: string;
  currency: string;
  companyId: string;
  reference: string;
  bankReference: string;
  sourceBankName: string;
  bankAccountName: string;
  bankAccountNumber: string;
  sourceBankAccountName: string;
  sourceBankAccountNumber: string;
  createdAt?: string;
  updatedAt?: string;
  completedAt?: string;
}

async function handleTransactionDepositSuccess(data: TransactionDepositData): Promise<any> {
  const virtualAccountId = data.id;
  let session: mongoose.ClientSession | null = null;

  try {
    let localAccount = await IntegrationBankAccountRepo.getIntegrationAccountByProviderId(virtualAccountId);

    if (!localAccount) {
      logger.warn(
        `Brail webhook: No local account found for provider ID ${virtualAccountId}. Event: transaction.deposit.success. Skipping sync.`
      );
      return;
    }
    const financialAccount = await FinancialAccountRepo.getFinancialAccountByWorkspaceIdAndCurrency(
      localAccount.workspaceId,
      data.currency.toUpperCase()
    );
    if (!financialAccount) {
      throw new Error(
        `Financial account for workspace ID ${localAccount.workspaceId} not found. localAccount : ${localAccount}, data: ${data}`
      );
    }
    session = await mongoose.startSession();
    session.startTransaction();

    const databaseData: Partial<IntegrationTransactionAttributes> = {
      amount: parseInt(data.amount),
      currency: data.currency.toUpperCase(),
      status: data.status as IntegrationTransactionStatus,
      description: data.action,
      reference: data.reference,
      integrationAccountId: localAccount._id,
      workspaceId: localAccount.workspaceId,
      integrationUserId: localAccount.integrationUserId,
      provider: IntegrationProvider.Brails,
      providerTransactionId: data.id,
      transactionType: IntegrationTransactionType.Credit,
      transactionCategory: IntegrationTransactionCategory.Deposit,
      fee: parseInt(data.fees),
      netAmount: parseInt(data.amount) - parseInt(data.fees),
      sender: {
        name: data.sourceBankAccountName,
        accountNumber: data.sourceBankAccountNumber,
        bankName: data.sourceBankName
      },
      recipient: {
        name: data.bankAccountName,
        accountNumber: data.bankAccountNumber
      },
      externalReference: data.bankReference,
      raw: data,
      providerData: {
        createdAt: data.createdAt,
        updatedAt: data.updatedAt,
        completedAt: data.completedAt
      }
    };

    const createdTransaction = await IntegrationTransactionRepo.createIntegrationTransaction(databaseData, session);
    if (!createdTransaction) {
      throw new Error(`Failed to create transaction for Brail deposit ${data.id}`);
    }

    const amount = Number(data.amount);
    if (isNaN(amount)) {
      throw new Error(`Invalid amount received: ${data.amount}`);
    }

    await FinancialAccountRepo.incrementBalance(financialAccount.id, amount, session);
    const currentBalance = localAccount.balance?.current ?? 0;
    await IntegrationBankAccountRepo.updateIntegrationAccount(
      localAccount._id,
      { balance: { ...localAccount.balance, current: currentBalance + amount } },
      session
    );

    logger.info(`Brail transaction synced [transaction.deposit.success]: ${createdTransaction.reference}`);
    await session.commitTransaction();

    return {
      workspace: localAccount.workspaceId,
      data: {
        event: 'transaction.deposit.success',
        data: {
          id: createdTransaction._id,
          amount: createdTransaction.amount,
          reference: createdTransaction.reference,
          status: createdTransaction.status,
          currency: createdTransaction.currency,
          fees: createdTransaction.fee,
          action: createdTransaction.description,
          companyId: createdTransaction.integrationUserId,
          bankReference: createdTransaction.externalReference,
          sourceBankName: createdTransaction.sender?.bankName,
          bankAccountName: createdTransaction.recipient?.name,
          bankAccountNumber: createdTransaction.recipient?.accountNumber,
          sourceBankAccountName: createdTransaction.sender?.name,
          sourceBankAccountNumber: createdTransaction.sender?.accountNumber
        }
      }
    };
  } catch (error) {
    if (session) {
      await session.abortTransaction();
    }
    logger.error(`Error handling Brail webhook [transaction.deposit.success] for account ${virtualAccountId}:`, error);
    throw error;
  } finally {
    if (session) {
      await session.endSession();
    }
  }
}

/**
 * Handle virtual card created failed event
 */
interface VirtualCardCreatedFailedData {
  id: string;
  reason: string;
  companyId: string;
  reference: string;
}

async function handleVirtualCardCreatedFailed(data: VirtualCardCreatedFailedData): Promise<any> {
  const cardId = data.id;

  try {
    let localCard = await IntegrationCardRepo.getIntegrationCardByProviderId(cardId);

    if (!localCard) {
      logger.warn(
        `Brail webhook: No local card found for provider ID ${cardId}. Event: virtualcard.created.failed. Skipping sync.`
      );
      return;
    }

    const account = await FinancialAccountRepo.getFinancialAccountByWorkspaceId(localCard.workspaceId);
    if (!account) {
      throw new Error(`Financial account for workspace ID ${localCard.workspaceId} not found.`);
    }
    const initialAmount = localCard.providerData?.initialAmount / 100;

    await FinancialAccountRepo.incrementBalance(account.id, initialAmount);

    const { data: providerCardData } = await brailIntegration.BrailRequests.fetchCard(cardId);
    if (!providerCardData) {
      logger.warn(
        `Brail webhook: No provider card data found for provider ID ${cardId}. Event: virtualcard.created.failed. Skipping sync.`
      );
      return;
    }

    const updatedCard = await IntegrationCardRepo.updateIntegrationCard(localCard._id, {
      status: providerCardData.status as IntegrationCardStatus,
      providerData: { ...localCard.providerData, createdStatus: providerCardData.createdStatus },
      raw: providerCardData
    });

    if (!updatedCard) {
      throw new Error(`Failed to update card for Brail virtual card ${cardId}`);
    }

    logger.info(`Brail card updated [virtualcard.created.failed]: ${updatedCard._id}`);
    return {
      workspace: updatedCard.workspaceId,
      data: {
        event: 'virtualcard.created.failed',
        data: {
          id: updatedCard._id,
          reason: data.reason,
          companyId: updatedCard.integrationUserId,
          reference: data.reference
        }
      }
    };
  } catch (error) {
    logger.error(`Error handling Brail webhook [virtualcard.created.failed] for card ${cardId}:`, error);
    throw error;
  }
}

/**
 * Handle virtual card created success event
 */
interface VirtualCardCreatedSuccessData {
  id: string;
  status: string;
  companyId: string;
  reference: string;
  createdStatus: string;
}

async function handleVirtualCardCreatedSuccess(data: VirtualCardCreatedSuccessData): Promise<any> {
  const cardId = data.id;

  try {
    let localCard = await IntegrationCardRepo.getIntegrationCardByProviderId(cardId);

    if (!localCard) {
      logger.warn(
        `Brail webhook: No local card found for provider ID ${cardId}. Event: virtualcard.created.success. Skipping sync.`
      );
      return;
    }

    const updatedCard = await IntegrationCardRepo.updateIntegrationCard(localCard._id, {
      status: IntegrationCardStatus.Active,
      providerData: { ...localCard.providerData, createdStatus: 'success' },
      raw: { ...localCard.raw, status: data.status }
    });

    if (!updatedCard) {
      throw new Error(`Failed to update card for Brail virtual card ${cardId}`);
    }

    logger.info(`Brail card updated [virtualcard.created.success]: ${updatedCard._id}`);
    return {
      workspace: updatedCard.workspaceId,
      data: {
        event: 'virtualcard.created.success',
        data: {
          id: updatedCard._id,
          status: updatedCard.status,
          companyId: updatedCard.integrationUserId,
          reference: data.reference,
          createdStatus: data.createdStatus
        }
      }
    };
  } catch (error) {
    logger.error(`Error handling Brail webhook [virtualcard.created.success] for card ${cardId}:`, error);
    throw error;
  }
}

/**
 * Handle virtual card topup success event
 */
interface VirtualCardTopupSuccessData {
  id: string;
  amount: number;
  cardId: string;
  status: string;
  companyId: string;
  narrative: string;
  reference: string;
}

async function handleVirtualCardTopupSuccess(data: VirtualCardTopupSuccessData): Promise<any> {
  const cardId = data.cardId;
  const transactionId = data.id;
  let session: mongoose.ClientSession | null = null;

  try {
    let localCard = await IntegrationCardRepo.getIntegrationCardByProviderId(cardId);

    if (!localCard) {
      logger.warn(
        `Brail webhook: No local card found for provider ID ${cardId}. Event: virtualcard.topup.success. Skipping sync.`
      );
      return;
    }

    let transaction = await IntegrationTransactionRepo.getIntegrationTransactionByProvider(
      localCard.workspaceId,
      IntegrationProvider.Brails,
      transactionId
    );

    if (!transaction) {
      logger.warn(
        `Brail webhook: No local transaction found for provider ID ${transactionId}. Event: virtualcard.topup.success. Skipping sync.`
      );
      return;
    }

    session = await mongoose.startSession();
    session.startTransaction();

    const providerTransaction = await brailIntegration.BrailRequests.getTransaction(transactionId);
    if (!providerTransaction.data) {
      throw new Error(`No provider transaction data found for Brail transaction ${transactionId}`);
    }

    const updatedTransaction = await IntegrationTransactionRepo.updateIntegrationTransaction(
      transaction._id,
      {
        status: data.status as IntegrationTransactionStatus,
        raw: providerTransaction.data
      },
      session
    );

    if (!updatedTransaction) {
      throw new Error(`Failed to update transaction for Brail card top-up ${transactionId}`);
    }

    const providerCardData = await brailIntegration.BrailRequests.fetchCard(cardId);
    const updatedCard = await IntegrationCardRepo.updateIntegrationCard(
      localCard._id,
      {
        balance: { available: providerCardData.data.balance, current: providerCardData.data.balance },
        raw: providerCardData.data
      },
      session
    );

    if (!updatedCard) {
      throw new Error(`Failed to update card balance for Brail virtual card ${cardId}`);
    }

    logger.info(`Brail card top-up synced [virtualcard.topup.success]: ${updatedTransaction.reference}`);
    await session.commitTransaction();

    return {
      workspace: updatedCard.workspaceId,
      data: {
        event: 'virtualcard.topup.success',
        data: {
          id: updatedTransaction._id,
          amount: updatedTransaction.amount,
          cardId: updatedCard._id,
          status: updatedTransaction.status,
          companyId: updatedCard.integrationUserId,
          narrative: data.narrative,
          reference: data.reference
        }
      }
    };
  } catch (error) {
    if (session) {
      await session.abortTransaction();
    }
    logger.error(
      `Error handling Brail webhook [virtualcard.topup.success] for card ${cardId} and transaction ${transactionId}:`,
      error
    );
    throw error;
  } finally {
    if (session) {
      await session.endSession();
    }
  }
}

/**
 * Handle virtual card topup failed event
 */
interface VirtualCardTopupFailedData {
  id: string;
  amount: number;
  cardId: string;
  status: string;
  companyId: string;
  narrative: string;
  reference: string;
}

async function handleVirtualCardTopupFailed(data: VirtualCardTopupFailedData): Promise<any> {
  const cardId = data.cardId;
  const transactionId = data.id;
  let session: mongoose.ClientSession | null = null;

  try {
    let localCard = await IntegrationCardRepo.getIntegrationCardByProviderId(cardId);

    if (!localCard) {
      logger.warn(
        `Brail webhook: No local card found for provider ID ${cardId}. Event: virtualcard.topup.failed. Skipping sync.`
      );
      return;
    }

    let transaction = await IntegrationTransactionRepo.getIntegrationTransactionByProvider(
      localCard.workspaceId,
      IntegrationProvider.Brails,
      transactionId
    );

    if (!transaction) {
      logger.warn(
        `Brail webhook: No local transaction found for provider ID ${transactionId}. Event: virtualcard.topup.failed. Skipping sync.`
      );
      return;
    }

    const account = await FinancialAccountRepo.getFinancialAccountByWorkspaceId(localCard.workspaceId);
    if (!account) {
      throw new Error(`Financial account for workspace ID ${localCard.workspaceId} not found.`);
    }

    const charge =
      Number(data.amount) > 100
        ? config.integrations.brails.charges.virtualCard.topUpAbove100
        : config.integrations.brails.charges.virtualCard.topUpBelow100;

    await FinancialAccountRepo.incrementBalance(account.id, data.amount);
    session = await mongoose.startSession();
    session.startTransaction();

    const providerTransaction = await brailIntegration.BrailRequests.getTransaction(transactionId);
    if (!providerTransaction.data) {
      throw new Error(`No provider transaction data found for Brail transaction ${transactionId}`);
    }

    const updatedTransaction = await IntegrationTransactionRepo.updateIntegrationTransaction(
      transaction._id,
      {
        status: data.status as IntegrationTransactionStatus,
        raw: providerTransaction.data
      },
      session
    );

    if (!updatedTransaction) {
      throw new Error(`Failed to update transaction for Brail card top-up ${transactionId}`);
    }

    const providerCardData = await brailIntegration.BrailRequests.fetchCard(cardId);
    const updatedCard = await IntegrationCardRepo.updateIntegrationCard(
      localCard._id,
      {
        balance: { available: providerCardData.data.balance, current: providerCardData.data.balance },
        raw: providerCardData.data
      },
      session
    );

    if (!updatedCard) {
      throw new Error(`Failed to update card for Brail virtual card ${cardId}`);
    }

    logger.info(`Brail card top-up failed synced [virtualcard.topup.failed]: ${updatedTransaction.reference}`);
    await session.commitTransaction();

    return {
      workspace: updatedCard.workspaceId,
      data: {
        event: 'virtualcard.topup.failed',
        data: {
          id: updatedTransaction._id,
          amount: updatedTransaction.amount,
          cardId: updatedCard._id,
          status: updatedTransaction.status,
          companyId: updatedCard.integrationUserId,
          narrative: data.narrative,
          reference: data.reference
        }
      }
    };
  } catch (error) {
    if (session) {
      await session.abortTransaction();
    }
    logger.error(
      `Error handling Brail webhook [virtualcard.topup.failed] for card ${cardId} and transaction ${transactionId}:`,
      error
    );
    throw error;
  } finally {
    if (session) {
      await session.endSession();
    }
  }
}

/**
 * Handle virtual card withdrawal success event
 */
interface VirtualCardWithdrawalSuccessData {
  status: string;
  cardId: string;
  id: string;
  companyId: string;
  amount: number;
  reference: string;
  narrative: string;
  isTerminated: boolean;
}

async function handleVirtualCardWithdrawalSuccess(data: VirtualCardWithdrawalSuccessData): Promise<any> {
  const cardId = data.cardId;
  const transactionId = data.id;
  let session: mongoose.ClientSession | null = null;

  try {
    const localCard = await IntegrationCardRepo.getIntegrationCardByProviderId(cardId);

    if (!localCard) {
      logger.warn(
        `Brail webhook: No local card found for provider ID ${cardId}. Event: virtualcard.withdrawal.success. Skipping sync.`
      );
      return;
    }

    const transaction = await IntegrationTransactionRepo.getIntegrationTransactionByProvider(
      localCard.workspaceId,
      IntegrationProvider.Brails,
      transactionId
    );

    if (!transaction) {
      logger.warn(
        `Brail webhook: No local transaction found for provider ID ${transactionId}. Event: virtualcard.withdrawal.success. Skipping sync.`
      );
      return;
    }

    session = await mongoose.startSession();
    session.startTransaction();

    const providerTransaction = await brailIntegration.BrailRequests.getTransaction(transactionId);
    if (!providerTransaction.data) {
      throw new Error(`No provider transaction data found for Brail transaction ${transactionId}`);
    }

    const updatedTransaction = await IntegrationTransactionRepo.updateIntegrationTransaction(
      transaction._id,
      {
        status: data.status as IntegrationTransactionStatus,
        raw: providerTransaction.data
      },
      session
    );

    if (!updatedTransaction) {
      throw new Error(`Failed to update transaction for Brail card withdrawal ${transactionId}`);
    }

    const providerCardData = await brailIntegration.BrailRequests.fetchCard(cardId);
    const updatedCard = await IntegrationCardRepo.updateIntegrationCard(
      localCard._id,
      {
        balance: { available: providerCardData.data.balance, current: providerCardData.data.balance },
        raw: providerCardData.data
      },
      session
    );

    if (!updatedCard) {
      throw new Error(`Failed to update card balance for Brail virtual card ${cardId}`);
    }

    logger.info(`Brail card withdrawal synced [virtualcard.withdrawal.success]: ${updatedTransaction.reference}`);
    await session.commitTransaction();

    return {
      workspace: updatedCard.workspaceId,
      data: {
        event: 'virtualcard.withdrawal.success',
        data: {
          id: updatedTransaction._id,
          amount: updatedTransaction.amount,
          cardId: updatedCard._id,
          status: updatedTransaction.status,
          companyId: updatedCard.integrationUserId,
          narrative: data.narrative,
          reference: data.reference,
          isTerminated: data.isTerminated
        }
      }
    };
  } catch (error) {
    if (session) {
      await session.abortTransaction();
    }
    logger.error(
      `Error handling Brail webhook [virtualcard.withdrawal.success] for card ${cardId} and transaction ${transactionId}:`,
      error
    );
    throw error;
  } finally {
    if (session) {
      await session.endSession();
    }
  }
}

/**
 * Handle virtual card withdrawal failed event
 */
interface VirtualCardWithdrawalFailedData {
  id: string;
  amount: number;
  cardId: string;
  status: string;
  companyId: string;
  narrative: string;
  reference: string;
  isTerminated: boolean;
}

async function handleVirtualCardWithdrawalFailed(data: VirtualCardWithdrawalFailedData): Promise<any> {
  const cardId = data.cardId;
  const transactionId = data.id;
  let session: mongoose.ClientSession | null = null;

  try {
    const localCard = await IntegrationCardRepo.getIntegrationCardByProviderId(cardId);

    if (!localCard) {
      logger.warn(
        `Brail webhook: No local card found for provider ID ${cardId}. Event: virtualcard.withdrawal.failed. Skipping sync.`
      );
      return;
    }

    const transaction = await IntegrationTransactionRepo.getIntegrationTransactionByProvider(
      localCard.workspaceId,
      IntegrationProvider.Brails,
      transactionId
    );

    if (!transaction) {
      logger.warn(
        `Brail webhook: No local transaction found for provider ID ${transactionId}. Event: virtualcard.withdrawal.failed. Skipping sync.`
      );
      return;
    }

    session = await mongoose.startSession();
    session.startTransaction();

    const providerTransaction = await brailIntegration.BrailRequests.getTransaction(transactionId);
    if (!providerTransaction.data) {
      throw new Error(`No provider transaction data found for Brail transaction ${transactionId}`);
    }

    const updatedTransaction = await IntegrationTransactionRepo.updateIntegrationTransaction(
      transaction._id,
      {
        status: data.status as IntegrationTransactionStatus,
        raw: providerTransaction.data
      },
      session
    );

    if (!updatedTransaction) {
      throw new Error(`Failed to update transaction for Brail card withdrawal ${transactionId}`);
    }

    const providerCardData = await brailIntegration.BrailRequests.fetchCard(cardId);
    const updatedCard = await IntegrationCardRepo.updateIntegrationCard(
      localCard._id,
      {
        balance: { available: providerCardData.data.balance, current: providerCardData.data.balance },
        raw: providerCardData.data
      },
      session
    );

    if (!updatedCard) {
      throw new Error(`Failed to update card balance for Brail virtual card ${cardId}`);
    }

    logger.info(`Brail card withdrawal failed synced [virtualcard.withdrawal.failed]: ${updatedTransaction.reference}`);
    await session.commitTransaction();

    return {
      workspace: updatedCard.workspaceId,
      data: {
        event: 'virtualcard.withdrawal.failed',
        data: {
          id: updatedTransaction._id,
          amount: updatedTransaction.amount,
          cardId: updatedCard._id,
          status: updatedTransaction.status,
          companyId: updatedCard.integrationUserId,
          narrative: data.narrative,
          reference: data.reference,
          isTerminated: data.isTerminated
        }
      }
    };
  } catch (error) {
    if (session) {
      await session.abortTransaction();
    }
    logger.error(
      `Error handling Brail webhook [virtualcard.withdrawal.failed] for card ${cardId} and transaction ${transactionId}:`,
      error
    );
    throw error;
  } finally {
    if (session) {
      await session.endSession();
    }
  }
}

/**
 * Handle virtual card transaction debit event
 */
interface VirtualCardTransactionDebitData {
  id: string;
  amount: number;
  cardId: string;
  reason: string | null;
  status: string;
  companyId: string;
  narrative: string;
  reference: string;
}

async function handleVirtualCardTransactionDebit(data: VirtualCardTransactionDebitData): Promise<any> {
  const cardId = data.cardId;
  const transactionId = data.id;
  let session: mongoose.ClientSession | null = null;

  try {
    const localCard = await IntegrationCardRepo.getIntegrationCardByProviderId(cardId);

    if (!localCard) {
      logger.warn(
        `Brail webhook: No local card found for provider ID ${cardId}. Event: virtualcard.transaction.debit. Skipping sync.`
      );
      return;
    }

    const transaction = await IntegrationTransactionRepo.getIntegrationTransactionByProvider(
      localCard.workspaceId,
      IntegrationProvider.Brails,
      transactionId
    );

    if (!transaction) {
      logger.warn(
        `Brail webhook: No local transaction found for provider ID ${transactionId}. Event: virtualcard.transaction.debit. Skipping sync.`
      );
      return;
    }

    session = await mongoose.startSession();
    session.startTransaction();

    const providerTransaction = await brailIntegration.BrailRequests.getTransaction(transactionId);
    if (!providerTransaction.data) {
      throw new Error(`No provider transaction data found for Brail transaction ${transactionId}`);
    }

    const updatedTransaction = await IntegrationTransactionRepo.updateIntegrationTransaction(
      transaction._id,
      {
        status: data.status as IntegrationTransactionStatus,
        raw: providerTransaction.data
      },
      session
    );

    if (!updatedTransaction) {
      throw new Error(`Failed to update transaction for Brail virtual card debit ${transactionId}`);
    }

    const providerCardData = await brailIntegration.BrailRequests.fetchCard(cardId);
    const updatedCard = await IntegrationCardRepo.updateIntegrationCard(
      localCard._id,
      {
        balance: { available: providerCardData.data.balance, current: providerCardData.data.balance },
        raw: providerCardData.data
      },
      session
    );

    if (!updatedCard) {
      throw new Error(`Failed to update card balance for Brail virtual card ${cardId}`);
    }

    logger.info(`Brail virtual card debit synced [virtualcard.transaction.debit]: ${updatedTransaction.reference}`);
    await session.commitTransaction();

    return {
      workspace: updatedCard.workspaceId,
      data: {
        event: 'virtualcard.transaction.debit',
        data: {
          id: updatedTransaction._id,
          amount: updatedTransaction.amount,
          cardId: updatedCard._id,
          reason: data.reason,
          status: updatedTransaction.status,
          companyId: updatedCard.integrationUserId,
          narrative: data.narrative,
          reference: data.reference
        }
      }
    };
  } catch (error) {
    if (session) {
      await session.abortTransaction();
    }
    logger.error(
      `Error handling Brail webhook [virtualcard.transaction.debit] for card ${cardId} and transaction ${transactionId}:`,
      error
    );
    throw error;
  } finally {
    if (session) {
      await session.endSession();
    }
  }
}

/**
 * Handle virtual card transaction reversed event
 */
interface VirtualCardTransactionReversedData {
  id: string;
  amount: number;
  cardId: string;
  reason: string | null;
  status: string;
  companyId: string;
  narrative: string;
  reference: string;
}

async function handleVirtualCardTransactionReversed(data: VirtualCardTransactionReversedData): Promise<any> {
  const cardId = data.cardId;
  const transactionId = data.id;
  let session: mongoose.ClientSession | null = null;

  try {
    const localCard = await IntegrationCardRepo.getIntegrationCardByProviderId(cardId);

    if (!localCard) {
      logger.warn(
        `Brail webhook: No local card found for provider ID ${cardId}. Event: virtualcard.transaction.reversed. Skipping sync.`
      );
      return;
    }

    const transaction = await IntegrationTransactionRepo.getIntegrationTransactionByProvider(
      localCard.workspaceId,
      IntegrationProvider.Brails,
      transactionId
    );

    if (!transaction) {
      logger.warn(
        `Brail webhook: No local transaction found for provider ID ${transactionId}. Event: virtualcard.transaction.reversed. Skipping sync.`
      );
      return;
    }

    session = await mongoose.startSession();
    session.startTransaction();

    const providerTransaction = await brailIntegration.BrailRequests.getTransaction(transactionId);
    if (!providerTransaction.data) {
      throw new Error(`No provider transaction data found for Brail transaction ${transactionId}`);
    }

    const updatedTransaction = await IntegrationTransactionRepo.updateIntegrationTransaction(
      transaction._id,
      {
        status: data.status as IntegrationTransactionStatus,
        raw: providerTransaction.data
      },
      session
    );

    if (!updatedTransaction) {
      throw new Error(`Failed to update transaction for Brail virtual card transaction reversal ${transactionId}`);
    }

    const providerCardData = await brailIntegration.BrailRequests.fetchCard(cardId);
    const updatedCard = await IntegrationCardRepo.updateIntegrationCard(
      localCard._id,
      {
        balance: { available: providerCardData.data.balance, current: providerCardData.data.balance },
        raw: providerCardData.data
      },
      session
    );

    if (!updatedCard) {
      throw new Error(`Failed to update card balance for Brail virtual card ${cardId}`);
    }

    logger.info(
      `Brail virtual card transaction reversal synced [virtualcard.transaction.reversed]: ${updatedTransaction.reference}`
    );
    await session.commitTransaction();

    return {
      workspace: updatedCard.workspaceId,
      data: {
        event: 'virtualcard.transaction.reversed',
        data: {
          id: updatedTransaction._id,
          amount: updatedTransaction.amount,
          cardId: updatedCard._id,
          reason: data.reason,
          status: updatedTransaction.status,
          companyId: updatedCard.integrationUserId,
          narrative: data.narrative,
          reference: data.reference
        }
      }
    };
  } catch (error) {
    if (session) {
      await session.abortTransaction();
    }
    logger.error(
      `Error handling Brail webhook [virtualcard.transaction.reversed] for card ${cardId} and transaction ${transactionId}:`,
      error
    );
    throw error;
  } finally {
    if (session) {
      await session.endSession();
    }
  }
}

/**
 * Handle virtual card transaction declined event
 */
interface VirtualCardTransactionDeclinedData {
  id: string;
  amount: number;
  cardId: string;
  reason: string | null;
  status: string;
  companyId: string;
  narrative: string;
  reference: string;
}

async function handleVirtualCardTransactionDeclined(data: VirtualCardTransactionDeclinedData): Promise<any> {
  const cardId = data.cardId;
  const transactionId = data.id;
  let session: mongoose.ClientSession | null = null;

  try {
    const localCard = await IntegrationCardRepo.getIntegrationCardByProviderId(cardId);

    if (!localCard) {
      logger.warn(
        `Brail webhook: No local card found for provider ID ${cardId}. Event: virtualcard.transaction.declined. Skipping sync.`
      );
      return;
    }

    const account = await FinancialAccountRepo.getFinancialAccountByWorkspaceId(localCard.workspaceId);
    if (!account) {
      throw new Error(`Financial account for workspace ID ${localCard.workspaceId} not found.`);
    }

    const charge = config.integrations.brails.charges.virtualCard.declineFee;

    await FinancialAccountRepo.deductFromFinancialAccount(account.id, charge);

    const transaction = await IntegrationTransactionRepo.getIntegrationTransactionByProvider(
      localCard.workspaceId,
      IntegrationProvider.Brails,
      transactionId
    );

    if (!transaction) {
      logger.warn(
        `Brail webhook: No local transaction found for provider ID ${transactionId}. Event: virtualcard.transaction.declined. Skipping sync.`
      );
      return;
    }

    session = await mongoose.startSession();
    session.startTransaction();

    const providerTransaction = await brailIntegration.BrailRequests.getTransaction(transactionId);
    if (!providerTransaction.data) {
      throw new Error(`No provider transaction data found for Brail transaction ${transactionId}`);
    }

    const updatedTransaction = await IntegrationTransactionRepo.updateIntegrationTransaction(
      transaction._id,
      {
        status: data.status as IntegrationTransactionStatus,
        raw: providerTransaction.data
      },
      session
    );

    if (!updatedTransaction) {
      throw new Error(`Failed to update transaction for Brail virtual card transaction decline ${transactionId}`);
    }

    const providerCardData = await brailIntegration.BrailRequests.fetchCard(cardId);
    const updatedCard = await IntegrationCardRepo.updateIntegrationCard(
      localCard._id,
      {
        balance: { available: providerCardData.data.balance, current: providerCardData.data.balance },
        raw: providerCardData.data
      },
      session
    );

    if (!updatedCard) {
      throw new Error(`Failed to update card balance for Brail virtual card ${cardId}`);
    }

    logger.info(
      `Brail virtual card transaction decline synced [virtualcard.transaction.declined]: ${updatedTransaction.reference}`
    );
    await session.commitTransaction();

    return {
      workspace: updatedCard.workspaceId,
      data: {
        event: 'virtualcard.transaction.declined',
        data: {
          id: updatedTransaction._id,
          amount: updatedTransaction.amount,
          cardId: updatedCard._id,
          reason: data.reason,
          status: updatedTransaction.status,
          companyId: updatedCard.integrationUserId,
          narrative: data.narrative,
          reference: data.reference
        }
      }
    };
  } catch (error) {
    if (session) {
      await session.abortTransaction();
    }
    logger.error(
      `Error handling Brail webhook [virtualcard.transaction.declined] for card ${cardId} and transaction ${transactionId}:`,
      error
    );
    throw error;
  } finally {
    if (session) {
      await session.endSession();
    }
  }
}

/**
 * Handle virtual card transaction declined frozen event
 */
interface VirtualCardTransactionDeclinedFrozenData {
  cardId: string;
  reason: string;
  companyId: string;
  reference: string;
}

async function handleVirtualCardTransactionDeclinedFrozen(data: VirtualCardTransactionDeclinedFrozenData): Promise<any> {
  const cardId = data.cardId;

  try {
    const localCard = await IntegrationCardRepo.getIntegrationCardByProviderId(cardId);

    if (!localCard) {
      logger.warn(
        `Brail webhook: No local card found for provider ID ${cardId}. Event: virtualcard.transaction.declined.frozen. Skipping sync.`
      );
      return;
    }

    const providerCardData = await brailIntegration.BrailRequests.fetchCard(cardId);
    const updatedCard = await IntegrationCardRepo.updateIntegrationCard(localCard._id, {
      balance: { available: providerCardData.data.balance, current: providerCardData.data.balance },
      raw: providerCardData.data
    });

    if (!updatedCard) {
      throw new Error(`Failed to update card balance for Brail virtual card ${cardId}`);
    }

    logger.info(
      `Brail virtual card transaction declined frozen synced [virtualcard.transaction.declined.frozen]: ${updatedCard._id}`
    );

    return {
      workspace: updatedCard.workspaceId,
      data: {
        event: 'virtualcard.transaction.declined.frozen',
        data: {
          cardId: updatedCard._id,
          reason: data.reason,
          companyId: updatedCard.integrationUserId,
          reference: data.reference
        }
      }
    };
  } catch (error) {
    logger.error(`Error handling Brail webhook [virtualcard.transaction.declined.frozen] for card ${cardId}:`, error);
    throw error;
  }
}

/**
 * Handle virtual card transaction declined terminated event
 */
interface VirtualCardTransactionDeclinedTerminatedData {
  cardId: string;
  reason: string;
  companyId: string;
  reference: string;
  balanceBeforeTermination: number;
}

async function handleVirtualCardTransactionDeclinedTerminated(data: VirtualCardTransactionDeclinedTerminatedData): Promise<any> {
  const cardId = data.cardId;

  try {
    const localCard = await IntegrationCardRepo.getIntegrationCardByProviderId(cardId);

    if (!localCard) {
      logger.warn(
        `Brail webhook: No local card found for provider ID ${cardId}. Event: virtualcard.transaction.declined.terminated. Skipping sync.`
      );
      return;
    }

    const providerCardData = await brailIntegration.BrailRequests.fetchCard(cardId);
    const updatedCard = await IntegrationCardRepo.updateIntegrationCard(localCard._id, {
      balance: { available: providerCardData.data.balance, current: providerCardData.data.balance },
      raw: providerCardData.data
    });

    if (!updatedCard) {
      throw new Error(`Failed to update card balance for Brail virtual card ${cardId}`);
    }

    logger.info(
      `Brail virtual card transaction declined terminated synced [virtualcard.transaction.declined.terminated]: ${updatedCard._id}`
    );

    return {
      workspace: updatedCard.workspaceId,
      data: {
        event: 'virtualcard.transaction.declined.terminated',
        data: {
          cardId: updatedCard._id,
          reason: data.reason,
          companyId: updatedCard.integrationUserId,
          reference: data.reference,
          balanceBeforeTermination: data.balanceBeforeTermination
        }
      }
    };
  } catch (error) {
    logger.error(`Error handling Brail webhook [virtualcard.transaction.declined.terminated] for card ${cardId}:`, error);
    throw error;
  }
}

/**
 * Handle virtual card transaction authorization failed event
 */
interface VirtualCardTransactionAuthorizationFailedData {
  id: string;
  amount: number;
  cardId: string;
  reason: string;
  status: string;
  companyId: string;
  reference: string;
}

async function handleVirtualCardTransactionAuthorizationFailed(
  data: VirtualCardTransactionAuthorizationFailedData
): Promise<any> {
  const cardId = data.cardId;
  const transactionId = data.id;
  let session: mongoose.ClientSession | null = null;

  try {
    const localCard = await IntegrationCardRepo.getIntegrationCardByProviderId(cardId);

    if (!localCard) {
      logger.warn(
        `Brail webhook: No local card found for provider ID ${cardId}. Event: virtualcard.transaction.authorization.failed. Skipping sync.`
      );
      return;
    }

    const transaction = await IntegrationTransactionRepo.getIntegrationTransactionByProvider(
      localCard.workspaceId,
      IntegrationProvider.Brails,
      transactionId
    );

    if (!transaction) {
      logger.warn(
        `Brail webhook: No local transaction found for provider ID ${transactionId}. Event: virtualcard.transaction.authorization.failed. Skipping sync.`
      );
      return;
    }

    session = await mongoose.startSession();
    session.startTransaction();

    const providerTransaction = await brailIntegration.BrailRequests.getTransaction(transactionId);
    if (!providerTransaction.data) {
      throw new Error(`No provider transaction data found for Brail transaction ${transactionId}`);
    }

    const updatedTransaction = await IntegrationTransactionRepo.updateIntegrationTransaction(
      transaction._id,
      {
        status: data.status as IntegrationTransactionStatus,
        raw: providerTransaction.data
      },
      session
    );

    if (!updatedTransaction) {
      throw new Error(`Failed to update transaction for Brail virtual card transaction authorization failure ${transactionId}`);
    }

    const providerCardData = await brailIntegration.BrailRequests.fetchCard(cardId);
    const updatedCard = await IntegrationCardRepo.updateIntegrationCard(
      localCard._id,
      {
        balance: { available: providerCardData.data.balance, current: providerCardData.data.balance },
        raw: providerCardData.data
      },
      session
    );

    if (!updatedCard) {
      throw new Error(`Failed to update card balance for Brail virtual card ${cardId}`);
    }

    logger.info(
      `Brail virtual card transaction authorization failure synced [virtualcard.transaction.authorization.failed]: ${updatedTransaction.reference}`
    );
    await session.commitTransaction();

    return {
      workspace: updatedCard.workspaceId,
      data: {
        event: 'virtualcard.transaction.authorization.failed',
        data: {
          id: updatedTransaction._id,
          amount: updatedTransaction.amount,
          cardId: updatedCard._id,
          reason: data.reason,
          status: updatedTransaction.status,
          companyId: updatedCard.integrationUserId,
          reference: data.reference
        }
      }
    };
  } catch (error) {
    if (session) {
      await session.abortTransaction();
    }
    logger.error(
      `Error handling Brail webhook [virtualcard.transaction.authorization.failed] for card ${cardId} and transaction ${transactionId}:`,
      error
    );
    throw error;
  } finally {
    if (session) {
      await session.endSession();
    }
  }
}

interface VirtualCardTransactionCrossborderData {
  amount: number;
  cardId: string;
  status: string;
  companyId: string;
  narrative: string;
  chargedAmount: number;
}

async function handleVirtualCardTransactionCrossborder(data: VirtualCardTransactionCrossborderData): Promise<any> {
  const cardId = data.cardId;

  try {
    const localCard = await IntegrationCardRepo.getIntegrationCardByProviderId(cardId);

    if (!localCard) {
      logger.warn(
        `Brail webhook: No local card found for provider ID ${cardId}. Event: virtualcard.transaction.crossborder. Skipping sync.`
      );
      return;
    }
    const account = await FinancialAccountRepo.getFinancialAccountByWorkspaceId(localCard.workspaceId);
    if (!account) {
      throw new Error(`Financial account for workspace ID ${localCard.workspaceId} not found.`);
    }

    const charge = Number((data.amount / 100) * (2.5 / 100)) + 0.5;

    await FinancialAccountRepo.deductFromFinancialAccount(account.id, charge);
    const providerCardData = await brailIntegration.BrailRequests.fetchCard(cardId);
    const updatedCard = await IntegrationCardRepo.updateIntegrationCard(localCard._id, {
      balance: { available: providerCardData.data.balance, current: providerCardData.data.balance },
      raw: providerCardData.data
    });

    if (!updatedCard) {
      throw new Error(`Failed to update card balance for Brail virtual card ${cardId}`);
    }

    logger.info(`Brail virtual card transaction crossborder synced [virtualcard.transaction.crossborder]: ${updatedCard._id}`);

    return {
      workspace: updatedCard.workspaceId,
      data: {
        event: 'virtualcard.transaction.crossborder',
        data: {
          cardId: updatedCard._id,
          amount: data.amount,
          status: data.status,
          companyId: updatedCard.integrationUserId,
          narrative: data.narrative,
          chargedAmount: data.chargedAmount
        }
      }
    };
  } catch (error) {
    logger.error(`Error handling Brail webhook [virtualcard.transaction.crossborder] for card ${cardId}:`, error);
    throw error;
  }
}

interface VirtualCardUserKycSuccessData {
  id: string;
  companyId: string;
  kycPassed: boolean;
  customerId: string;
  customerEmail: string;
}

async function handleVirtualCardUserKycSuccess(data: VirtualCardUserKycSuccessData): Promise<any> {
  const customerId = data.customerId;

  try {
    const integrationUser = await IntegrationUserRepo.getIntegrationUserByProviderId(customerId);

    if (!integrationUser) {
      logger.warn(
        `Brail webhook: No local integration user found for provider ID ${customerId}. Event: virtualcard.user.kyc.success. Skipping sync.`
      );
      return;
    }

    const providerCardUserData = await brailIntegration.BrailRequests.getCustomer(customerId);
    const updatedUser = await IntegrationUserRepo.updateIntegrationUser(integrationUser._id, {
      raw: providerCardUserData.data
    });

    if (!updatedUser) {
      throw new Error(`Failed to update integration user for Brail customer ${customerId}`);
    }
    logger.info(`Brail virtual card user KYC success synced [virtualcard.user.kyc.success]: ${updatedUser._id}`);

    return {
      workspace: integrationUser.workspaceId,
      data: {
        event: 'virtualcard.user.kyc.success',
        data: {
          kycPassed: data.kycPassed,
          customerId: updatedUser._id,
          customerEmail: updatedUser.email
        }
      }
    };
  } catch (error) {
    logger.error(`Error handling Brail webhook [virtualcard.user.kyc.success] for customer ${customerId}:`, error);
    throw error;
  }
}

interface VirtualCardUserKycFailedData {
  id: string;
  reason: string;
  companyId: string;
  kycPassed: boolean;
  customerId: string;
  customerEmail: string;
}

async function handleVirtualCardUserKycFailed(data: VirtualCardUserKycFailedData): Promise<any> {
  const customerId = data.customerId;

  try {
    const integrationUser = await IntegrationUserRepo.getIntegrationUserByProviderId(customerId);

    if (!integrationUser) {
      logger.warn(
        `Brail webhook: No local integration user found for provider ID ${customerId}. Event: virtualcard.user.kyc.failed. Skipping sync.`
      );
      return;
    }

    const providerCardUserData = await brailIntegration.BrailRequests.getCustomer(customerId);
    const updatedUser = await IntegrationUserRepo.updateIntegrationUser(integrationUser._id, {
      raw: providerCardUserData.data
    });

    if (!updatedUser) {
      throw new Error(`Failed to update integration user for Brail customer ${customerId}`);
    }
    logger.info(`Brail virtual card user KYC failed synced [virtualcard.user.kyc.failed]: ${updatedUser._id}`);

    return {
      workspace: integrationUser.workspaceId,
      data: {
        event: 'virtualcard.user.kyc.failed',
        data: {
          kycPassed: data.kycPassed,
          customerId: updatedUser._id,
          customerEmail: updatedUser.email
        }
      }
    };
  } catch (error) {
    logger.error(`Error handling Brail webhook [virtualcard.user.kyc.failed] for customer ${customerId}:`, error);
    throw error;
  }
}

interface VirtualCardTransactionTerminatedRefundData {
  id: string;
  date: string;
  amount: string;
  cardId: string;
  reason: string | null;
  status: string;
  companyId: string;
  narrative: string;
  reference: string;
}

async function handleVirtualCardTransactionTerminatedRefund(data: VirtualCardTransactionTerminatedRefundData): Promise<any> {
  const transactionId = data.id;
  const cardId = data.cardId;

  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const localCard = await IntegrationCardRepo.getIntegrationCardByProviderId(cardId, session);
    if (!localCard) {
      logger.warn(
        `Brail webhook: No local card found for provider ID ${cardId}. Event: virtualcard.transaction.terminated.refund. Skipping sync.`
      );
      return;
    }
    const providerTransaction = await brailIntegration.BrailRequests.getTransaction(transactionId);
    if (!providerTransaction.data) {
      throw new Error(`No provider transaction data found for Brail transaction ${transactionId}`);
    }

    const IntegrationTransaction = await IntegrationTransactionRepo.createIntegrationTransaction(
      {
        workspaceId: localCard.workspaceId,
        integrationUserId: localCard.integrationUserId,
        integrationCardId: localCard._id,
        provider: IntegrationProvider.Brails,
        providerTransactionId: transactionId,
        amount: parseFloat(data.amount),
        transactionType: IntegrationTransactionType.Debit,
        transactionCategory: IntegrationTransactionCategory.Refund,
        transactionMethod: IntegrationTransactionMethod.Card,
        providerData: {
          ...(data.date && { date: data.date }),
          ...(providerTransaction.data.balanceBefore && { balanceBefore: providerTransaction.data.balanceBefore }),
          ...(providerTransaction.data.balanceAfter && { balanceAfter: providerTransaction.data.balanceAfter }),
          ...(providerTransaction.data.fees && { fees: providerTransaction.data.fees }),
          ...(providerTransaction.data.exchangeRate && { exchangeRate: providerTransaction.data.exchangeRate }),
          ...(providerTransaction.data.payoutAmount && { payoutAmount: providerTransaction.data.payoutAmount }),
          ...(providerTransaction.data.payoutCurrency && { payoutCurrency: providerTransaction.data.payoutCurrency }),
          ...(providerTransaction.data.payoutUsdAmount && { payoutUsdAmount: providerTransaction.data.payoutUsdAmount }),
          ...(providerTransaction.data.beneficiary && { beneficiary: providerTransaction.data.beneficiary })
        },
        status: data.status as IntegrationTransactionStatus,
        currency: providerTransaction.data.currency,
        description: providerTransaction.data.description || data.narrative,
        reference: data.reference,
        raw: providerTransaction.data
      },
      session
    );
    if (!IntegrationTransaction) {
      throw new Error(`Failed to create transaction for Brail virtual card terminated refund ${transactionId}`);
    }

    const providerCardData = await brailIntegration.BrailRequests.fetchCard(cardId);
    const updatedCard = await IntegrationCardRepo.updateIntegrationCard(
      localCard._id,
      {
        balance: { available: providerCardData.data.balance, current: providerCardData.data.balance },
        raw: providerCardData.data
      },
      session
    );

    if (!updatedCard) {
      throw new Error(`Failed to update card balance for Brail virtual card ${cardId}`);
    }
    return {
      workspace: localCard.workspaceId,
      data: {
        event: 'virtualcard.transaction.terminated.refund',
        data: {
          id: IntegrationTransaction._id,
          amount: IntegrationTransaction.amount,
          cardId: localCard._id,
          reason: data.reason,
          status: IntegrationTransaction.status,
          companyId: localCard.integrationUserId,
          narrative: data.narrative,
          reference: IntegrationTransaction.reference
        }
      }
    };
  } catch (error) {
    await session.abortTransaction();
    logger.error(
      `Error handling Brail webhook [virtualcard.transaction.terminated.refund] for card ${cardId} and transaction ${transactionId}:`,
      error
    );
    throw error;
  } finally {
    await session.endSession();
  }
}

interface BeneficiaryStatusChangedData {
  companyId: string;
  id: string;
  reference: string;
  status: string;
  callbackUrl: string | null;
}

async function handleBeneficiaryStatusChanged(data: BeneficiaryStatusChangedData): Promise<any> {
  const beneficiaryId = data.id;

  const payoutDestination = await IntegrationPayoutDestinationRepo.getOneIntegrationPayoutDestination({
    providerDestinationId: beneficiaryId,
    provider: IntegrationProvider.Brails
  });
  const updatedPayoutDestination = await IntegrationPayoutDestinationRepo.updateIntegrationPayoutDestination(
    payoutDestination?._id!,
    {
      status: data.status as IntegrationPayoutDestinationStatus
    }
  );

  logger.info(`Brail beneficiary status changed synced [beneficiary.status.changed]: ${beneficiaryId}`);

  return {
    workspace: updatedPayoutDestination?.workspaceId,
    data: {
      event: 'beneficiary.status.changed',
      data: {
        companyId: updatedPayoutDestination?.integrationUserId,
        id: updatedPayoutDestination?._id,
        reference: data.reference,
        status: updatedPayoutDestination?.status,
        callbackUrl: data.callbackUrl
      }
    }
  };
}

interface BeneficiaryStatusPendingData {
  companyId: string;
  id: string;
  reference: string;
  status: string;
}

async function handleBeneficiaryStatusPending(data: BeneficiaryStatusPendingData): Promise<any> {
  const beneficiaryId = data.id;

  const payoutDestination = await IntegrationPayoutDestinationRepo.getOneIntegrationPayoutDestination({
    providerDestinationId: beneficiaryId,
    provider: IntegrationProvider.Brails
  });
  const updatedPayoutDestination = await IntegrationPayoutDestinationRepo.updateIntegrationPayoutDestination(
    payoutDestination?._id!,
    {
      status: data.status as IntegrationPayoutDestinationStatus
    }
  );

  logger.info(`Brail beneficiary status pending synced [beneficiary.status.pending]: ${beneficiaryId}`);

  return {
    workspace: updatedPayoutDestination?.workspaceId,
    data: {
      event: 'beneficiary.status.pending',
      data: {
        companyId: updatedPayoutDestination?.integrationUserId,
        id: updatedPayoutDestination?._id,
        reference: data.reference,
        status: updatedPayoutDestination?.status
      }
    }
  };
}

interface BeneficiaryStatusFailedData {
  companyId: string;
  id: string;
  reference: string;
  status: string;
  callbackUrl: string | null;
}

interface BeneficiaryStatusSuccessData {
  companyId: string;
  id: string;
  reference: string;
  status: string;
  callbackUrl: string | null;
}

async function handleBeneficiaryStatusSuccess(data: BeneficiaryStatusSuccessData): Promise<any> {
  const beneficiaryId = data.id;

  const payoutDestination = await IntegrationPayoutDestinationRepo.getOneIntegrationPayoutDestination({
    providerDestinationId: beneficiaryId,
    provider: IntegrationProvider.Brails
  });
  const updatedPayoutDestination = await IntegrationPayoutDestinationRepo.updateIntegrationPayoutDestination(
    payoutDestination?._id!,
    {
      status: data.status as IntegrationPayoutDestinationStatus
    }
  );

  logger.info(`Brail beneficiary status success synced [beneficiary.status.success]: ${beneficiaryId}`);

  return {
    workspace: updatedPayoutDestination?.workspaceId,
    data: {
      event: 'beneficiary.status.success',
      data: {
        companyId: updatedPayoutDestination?.integrationUserId,
        id: updatedPayoutDestination?._id,
        reference: data.reference,
        status: updatedPayoutDestination?.status,
        callbackUrl: data.callbackUrl
      }
    }
  };
}

async function handlePayoutTransferSuccess(data: any): Promise<any> {
  const payoutId = data.id;

  logger.info(`Brail payout transfer success synced [payout.transfer.success]: ${payoutId}`);

  const payout = await IntegrationTransactionRepo.getIntegrationTransactionByProviderTransactionId(payoutId);

  const updatedPayout = await IntegrationTransactionRepo.updateIntegrationTransaction(payout!._id, {
    status: 'completed' as IntegrationTransactionStatus
  });

  return {
    workspace: updatedPayout?.workspaceId,
    data: {
      event: 'payout.transfer.success',
      data: {
        fees: data.fees,
        type: data.type,
        amount: data.amount,
        status: data.status,
        channel: data.channel,
        reference: data.reference,
        id: updatedPayout?._id,
        companyId: updatedPayout?.integrationUserId,
        callbackUrl: data.callbackUrl
      }
    }
  };
}

async function handlePayoutTransferFailed(data: any): Promise<any> {
  const payoutId = data.id;

  // Implement logic to handle payout transfer failure
  logger.info(`Brail payout transfer failed synced [payout.transfer.failed]: ${payoutId}`);

  const payout = await IntegrationTransactionRepo.getIntegrationTransactionByProviderTransactionId(payoutId);

  const updatedPayout = await IntegrationTransactionRepo.updateIntegrationTransaction(payout!._id, {
    status: 'failed' as IntegrationTransactionStatus
  });

  return {
    workspace: updatedPayout?.workspaceId,
    data: {
      event: 'payout.transfer.failed',
      data: {
        fees: data.fees,
        type: data.type,
        amount: data.amount,
        status: data.status,
        channel: data.channel,
        reference: data.reference,
        id: updatedPayout?._id,
        companyId: updatedPayout?.integrationUserId,
        callbackUrl: data.callbackUrl
      }
    }
  };
}
