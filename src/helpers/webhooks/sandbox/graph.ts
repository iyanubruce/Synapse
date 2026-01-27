import * as IntegrationBankAccountRepo from '../../../database/repositories/integrations/sandbox/account';
import * as IntegrationCardRepo from '../../../database/repositories/integrations/sandbox/card';
import * as IntegrationTransactionRepo from '../../../database/repositories/integrations/sandbox/transaction';
import * as GraphMappers from '../../mappers/graph';
import * as DatabaseMappers from '../../mappers/database';
import logger from '../../../utils/logger';
import { IntegrationCardStatus } from '../../../constants/integrations';
import mongoose from 'mongoose';
import {
  AccountRecord,
  BankAccountRecord,
  CardRecord,
  WebhookAccountCreditEvent,
  WebhookCardTransactionEvent
} from '../../../interfaces/graph';

interface WebhookHandler {
  (data: any): Promise<any>;
}

const eventHandlers: Record<string, WebhookHandler> = {
  'account.created': handleAccountCreated,
  'account.issuance.failed': handleAccountIssuanceFailed,
  'account.migrated': handleAccountMigrated,
  'account.closed': handleAccountClosed,
  'account.updated': handleAccountUpdated,
  'card.created': handleCardCreated,
  'card.issuance.failed': handleCardIssuanceFailed,
  'card.frozen': handleCardFrozen,
  'card.closed': handleCardClosed,
  'account.credit': handleAccountCredit,
  'payout.success': handlePayoutSuccess,
  'payout.failed': handlePayoutFailed,
  'card.transaction': handleCardTransaction
};

export const handleGraphWebhookEvent = async (eventData: any): Promise<any> => {
  const { event_type, data } = eventData;
  const handler = eventHandlers[event_type];

  if (handler) {
    return await handler(data);
  } else {
    logger.debug(`Ignored Graph webhook event: ${event_type}`);
  }
};

interface BankAddress {
  city: string;
  country: string;
  line1: string;
  line2: string | null;
  postal_code: string;
  state: string;
}

interface AccountCreatedData {
  id: string;
  holder_id: string;
  holder_type: string;
  label: string;
  account_name: string;
  account_number: string;
  routing_number: string;
  bank_name: string;
  bank_code: string | null;
  bank_address: BankAddress;
  currency: string;
  balance: number;
  credit_pending: number;
  debit_pending: number;
  type: string;
  status: string;
  is_deleted: boolean;
  created_at: string;
  updated_at: string;
}

async function handleAccountCreated(data: AccountCreatedData) {
  try {
    let localAccount = await IntegrationBankAccountRepo.getIntegrationAccountByProviderId(data.id);

    if (!localAccount) {
      logger.warn(`Graph webhook: No local account found for provider ID ${data.id}. Skipping sync.`);
      return;
    }

    const databaseData = GraphMappers.mapGraphToDatabaseAccount(
      data as AccountRecord,
      localAccount.workspaceId,
      localAccount.integrationUserId
    );

    const updatedAccount = await IntegrationBankAccountRepo.updateIntegrationAccount(localAccount._id, databaseData);

    if (!updatedAccount) {
      throw new Error(`Failed to update local account for provider ID ${data.id}`);
    }

    logger.info(`Graph account created: ${updatedAccount.providerAccountId}`);

    return { workspace: updatedAccount.workspaceId, account: DatabaseMappers.mapDatabaseAccountToUnified(updatedAccount) };
  } catch (error) {
    logger.error(`Error handling Graph account created for account ${data.id}:`, error);
  }
}

interface AccountIssuanceFailedData {
  id: string;
  holder_id: string;
  holder_type: string;
  label: string;
  account_name: string;
  account_number: string | null;
  routing_number: string | null;
  bank_name: string | null;
  bank_code: string | null;
  bank_address: BankAddress | null;
  currency: string;
  balance: number;
  credit_pending: number;
  debit_pending: number;
  type: string;
  status: string;
  is_deleted: boolean;
  created_at: string;
  updated_at: string;
}

interface MigrationMeta {
  previous: string | null;
  next: string | null;
  balance_brought: number;
  balance_carried: number;
  balance_refunded: number;
}

async function handleAccountIssuanceFailed(data: AccountIssuanceFailedData) {
  try {
    let localAccount = await IntegrationBankAccountRepo.getIntegrationAccountByProviderId(data.id);

    if (!localAccount) {
      logger.warn(`Graph webhook: No local account found for provider ID ${data.id}. Skipping sync.`);
      return;
    }

    const databaseData = GraphMappers.mapGraphToDatabaseAccount(
      data as AccountRecord,
      localAccount.workspaceId,
      localAccount.integrationUserId
    );

    const updatedAccount = await IntegrationBankAccountRepo.updateIntegrationAccount(localAccount._id, databaseData);

    if (!updatedAccount) {
      throw new Error(`Failed to update local account for provider ID ${data.id}`);
    }

    logger.info(`Graph account issuance failed: ${updatedAccount.providerAccountId}`);

    return { workspace: updatedAccount.workspaceId, account: DatabaseMappers.mapDatabaseAccountToUnified(updatedAccount) };
  } catch (error) {
    logger.error(`Error handling Graph account issuance failed for account ${data.id}:`, error);
  }
}

interface AccountMigratedData {
  id: string;
  holder_id: string;
  holder_type: string;
  label: string;
  account_name: string;
  account_number: string;
  routing_number: string;
  bank_name: string;
  bank_code: string | null;
  bank_address: BankAddress;
  currency: string;
  balance: number;
  credit_pending: number;
  debit_pending: number;
  type: string;
  status: string;
  is_deleted: boolean;
  migration_meta: MigrationMeta;
  created_at: string;
  updated_at: string;
}

async function handleAccountMigrated(data: AccountMigratedData) {
  try {
    let localAccount = await IntegrationBankAccountRepo.getIntegrationAccountByProviderId(data.id);

    if (!localAccount) {
      logger.warn(`Graph webhook: No local account found for provider ID ${data.id}. Skipping sync.`);
      return;
    }

    const databaseData = GraphMappers.mapGraphToDatabaseAccount(
      data as unknown as AccountRecord,
      localAccount.workspaceId,
      localAccount.integrationUserId
    );

    const updatedAccount = await IntegrationBankAccountRepo.updateIntegrationAccount(localAccount._id, databaseData);

    if (!updatedAccount) {
      throw new Error(`Failed to update local account for provider ID ${data.id}`);
    }

    logger.info(`Graph account migrated: ${updatedAccount.providerAccountId}`);

    return { workspace: updatedAccount.workspaceId, account: DatabaseMappers.mapDatabaseAccountToUnified(updatedAccount) };
  } catch (error) {
    logger.error(`Error handling Graph account migrated for account ${data.id}:`, error);
  }
}
interface AccountClosedData {
  id: string;
  holder_id: string;
  holder_type: string;
  label: string;
  account_name: string;
  account_number: string;
  routing_number: string;
  bank_name: string;
  bank_code: string | null;
  bank_address: BankAddress;
  currency: string;
  balance: number;
  credit_pending: number;
  debit_pending: number;
  type: string;
  status: string;
  is_deleted: boolean;
  created_at: string;
  updated_at: string;
}
async function handleAccountClosed(data: AccountClosedData) {
  try {
    let localAccount = await IntegrationBankAccountRepo.getIntegrationAccountByProviderId(data.id);

    if (!localAccount) {
      logger.warn(`Graph webhook: No local account found for provider ID ${data.id}. Skipping sync.`);
      return;
    }

    const databaseData = GraphMappers.mapGraphToDatabaseAccount(
      data as AccountRecord,
      localAccount.workspaceId,
      localAccount.integrationUserId
    );

    const updatedAccount = await IntegrationBankAccountRepo.updateIntegrationAccount(localAccount._id, databaseData);

    if (!updatedAccount) {
      throw new Error(`Failed to update local account for provider ID ${data.id}`);
    }

    logger.info(`Graph account closed: ${updatedAccount.providerAccountId}`);

    return { workspace: updatedAccount.workspaceId, account: DatabaseMappers.mapDatabaseAccountToUnified(updatedAccount) };
  } catch (error) {
    logger.error(`Error handling Graph account closed for account ${data.id}:`, error);
  }
}

async function handleAccountUpdated(data: any) {
  try {
    let localAccount = await IntegrationBankAccountRepo.getIntegrationAccountByProviderId(data.id);

    if (!localAccount) {
      logger.warn(`Graph webhook: No local account found for provider ID ${data.id}. Skipping sync.`);
      return;
    }

    const databaseData = GraphMappers.mapGraphToDatabaseAccount(data, localAccount.workspaceId, localAccount.integrationUserId);

    const updatedAccount = await IntegrationBankAccountRepo.updateIntegrationAccount(localAccount._id, databaseData);

    if (!updatedAccount) {
      throw new Error(`Failed to update local account for provider ID ${data.id}`);
    }

    logger.info(`Graph account updated: ${updatedAccount.providerAccountId}`);

    return { workspace: updatedAccount.workspaceId, account: DatabaseMappers.mapDatabaseAccountToUnified(updatedAccount) };
  } catch (error) {
    logger.error(`Error handling Graph account updated for account ${data.id}:`, error);
  }
}

interface BillingAddress {
  address_type: string;
  city: string;
  country: string;
  line1: string;
  line2: string;
  postal_code: string;
  state: string;
}

interface CardCreatedData {
  id: string;
  holder_id: string;
  holder_type: string;
  balance: number;
  currency: string;
  brand: string;
  label: string;
  cardholder_name: string;
  number_masked: string;
  number: string;
  exp_month: string;
  exp_year: string;
  cvv: string;
  pin: string | null;
  billing_address: BillingAddress;
  is_deleted: boolean;
  status: string;
  created_at: string;
  updated_at: string;
}
async function handleCardCreated(data: CardCreatedData) {
  try {
    let localCard = await IntegrationCardRepo.getIntegrationCardByProviderId(data.id);

    if (!localCard) {
      logger.warn(`Graph webhook: No local card found for provider ID ${data.id}. Skipping sync.`);
      return;
    }

    const databaseData = GraphMappers.mapGraphToDatabaseCard(
      data as CardRecord,
      localCard.workspaceId,
      localCard.integrationUserId
    );

    const updatedCard = await IntegrationCardRepo.updateIntegrationCard(localCard._id, {
      status: databaseData.status as IntegrationCardStatus,
      raw: databaseData.raw
    });

    if (!updatedCard) {
      throw new Error(`Failed to update local card for provider ID ${data.id}`);
    }

    logger.info(`Graph card created: ${updatedCard.providerCardId}`);

    return { workspace: updatedCard.workspaceId, card: DatabaseMappers.mapDatabaseCardToUnified(updatedCard) };
  } catch (error) {
    logger.error(`Error handling Graph card created for card ${data.id}:`, error);
  }
}

interface CardIssuanceFailedData {
  id: string;
  holder_id: string;
  holder_type: string;
  balance: number;
  currency: string;
  brand: string;
  label: string;
  cardholder_name: string;
  number_masked: string | null;
  number: string | null;
  exp_month: string | null;
  exp_year: string | null;
  cvv: string | null;
  pin: string | null;
  billing_address: BillingAddress | null;
  is_deleted: boolean;
  status: string;
  created_at: string;
  updated_at: string;
}
async function handleCardIssuanceFailed(data: CardIssuanceFailedData) {
  try {
    let localCard = await IntegrationCardRepo.getIntegrationCardByProviderId(data.id);

    if (!localCard) {
      logger.warn(`Graph webhook: No local card found for provider ID ${data.id}. Skipping sync.`);
      return;
    }

    const databaseData = GraphMappers.mapGraphToDatabaseCard(
      data as CardRecord,
      localCard.workspaceId,
      localCard.integrationUserId
    );

    const updatedCard = await IntegrationCardRepo.updateIntegrationCard(localCard._id, {
      status: databaseData.status as IntegrationCardStatus,
      raw: databaseData.raw
    });

    if (!updatedCard) {
      throw new Error(`Failed to update local card for provider ID ${data.id}`);
    }

    logger.info(`Graph card issuance failed: ${updatedCard.providerCardId}`);

    return { workspace: updatedCard.workspaceId, card: DatabaseMappers.mapDatabaseCardToUnified(updatedCard) };
  } catch (error) {
    logger.error(`Error handling Graph card issuance failed for card ${data.id}:`, error);
  }
}
interface CardFrozenData {
  id: string;
  holder_id: string;
  holder_type: string;
  balance: number;
  currency: string;
  brand: string;
  label: string;
  cardholder_name: string;
  number_masked: string;
  number: string;
  exp_month: string;
  exp_year: string;
  cvv: string;
  pin: string | null;
  billing_address: BillingAddress;
  is_deleted: boolean;
  status: string;
  created_at: string;
  updated_at: string;
}
async function handleCardFrozen(data: CardFrozenData) {
  try {
    let localCard = await IntegrationCardRepo.getIntegrationCardByProviderId(data.id);

    if (!localCard) {
      logger.warn(`Graph webhook: No local card found for provider ID ${data.id}. Skipping sync.`);
      return;
    }

    const databaseData = GraphMappers.mapGraphToDatabaseCard(
      data as CardRecord,
      localCard.workspaceId,
      localCard.integrationUserId
    );

    const updatedCard = await IntegrationCardRepo.updateIntegrationCard(localCard._id, {
      status: databaseData.status as IntegrationCardStatus,
      raw: databaseData.raw
    });

    if (!updatedCard) {
      throw new Error(`Failed to update local card for provider ID ${data.id}`);
    }

    logger.info(`Graph card frozen: ${updatedCard.providerCardId}`);

    return { workspace: updatedCard.workspaceId, card: DatabaseMappers.mapDatabaseCardToUnified(updatedCard) };
  } catch (error) {
    logger.error(`Error handling Graph card frozen for card ${data.id}:`, error);
  }
}

interface EventTransaction {
  id: string;
  object_type: string;
  card_id: string;
  account_id: string | null;
  account_type: string | null;
  kind: string;
  deposit_id: string | null;
  payout_id: string | null;
  charge_id: string;
  linked_transaction_id: string | null;
  type: string;
  description: string;
  origin: string;
  category: string;
  currency: string;
  amount: number;
  balance_before: number;
  balance_after: number;
  status: string;
  created_at: string;
  updated_at: string;
}

interface CardClosedData {
  id: string;
  holder_id: string;
  holder_type: string;
  balance: number;
  currency: string;
  brand: string;
  label: string;
  cardholder_name: string;
  number_masked: string;
  number: string;
  exp_month: string;
  exp_year: string;
  cvv: string;
  pin: string | null;
  billing_address: BillingAddress;
  is_deleted: boolean;
  status: string;
  created_at: string;
  updated_at: string;
  event_transaction: EventTransaction;
}
async function handleCardClosed(data: CardClosedData) {
  try {
    let localCard = await IntegrationCardRepo.getIntegrationCardByProviderId(data.id);

    if (!localCard) {
      logger.warn(`Graph webhook: No local card found for provider ID ${data.id}. Skipping sync.`);
      return;
    }

    const databaseData = GraphMappers.mapGraphToDatabaseCard(
      data as CardRecord,
      localCard.workspaceId,
      localCard.integrationUserId
    );
    const updatedCard = await IntegrationCardRepo.updateIntegrationCard(localCard._id, {
      status: databaseData.status as IntegrationCardStatus,
      raw: databaseData.raw
    });

    if (!updatedCard) {
      throw new Error(`Failed to update local card for provider ID ${data.id}`);
    }

    logger.info(`Graph card closed: ${updatedCard.providerCardId}`);

    return { workspace: updatedCard.workspaceId, card: DatabaseMappers.mapDatabaseCardToUnified(updatedCard) };
  } catch (error) {
    logger.error(`Error handling Graph card closed for card ${data.id}:`, error);
  }
}

interface DepositData {
  id: string;
  account_id: string;
  amount: number;
  amount_settled: number;
  created_at: string;
  currency: string;
  fee: number;
  payer: {
    account_number: string | null;
    bank_name: string;
    name: string;
    routing_number: string;
    routing_type: string;
    trace_number: string;
  };
  status: string;
  type: string;
  updated_at: string;
}

interface BankAccountData {
  id: string;
  holder_id: string;
  holder_type: string;
  label: string;
  account_name: string;
  account_number: string;
  routing_number: string;
  bank_name: string;
  bank_code: string | null;
  bank_address: BankAddress;
  currency: string;
  balance: number;
  credit_pending: number;
  debit_pending: number;
  type: string;
  status: string;
  block_expiry: string | null;
  created_at: string;
  updated_at: string;
}

interface AccountCreditData {
  id: string;
  account_id: string;
  amount: number;
  balance_after: number;
  balance_before: number;
  bank_account: BankAccountData;
  created_at: string;
  currency: string;
  deposit: DepositData;
  deposit_id: string;
  description: string;
  kind: string;
  linked_transaction_id: string | null;
  payout_id: string | null;
  status: string;
  type: string;
  updated_at: string;
}
async function handleAccountCredit(data: AccountCreditData) {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const localAccount = await IntegrationBankAccountRepo.getIntegrationAccountByProviderId(data.account_id);
    if (!localAccount) {
      logger.warn(`Graph webhook: No local account found for provider ID ${data.account_id}. Skipping sync.`);
      return;
    }

    const { transaction, account } = GraphMappers.mapGraphDepositToTransactionAndAccount(
      data as unknown as WebhookAccountCreditEvent,
      localAccount
    );
    const createdTransaction = await IntegrationTransactionRepo.createIntegrationTransaction(transaction, session);

    if (!createdTransaction) {
      throw new Error(`Failed to create transaction for deposit ID ${data.deposit_id}`);
    }
    const updatedAccount = await IntegrationBankAccountRepo.updateIntegrationAccount(localAccount._id, account, session);
    if (!updatedAccount) {
      throw new Error(`Failed to update account for deposit ID ${data.deposit_id}`);
    }
    await session.commitTransaction();

    logger.info(`Graph deposit transaction created: ${createdTransaction._id}`);

    return {
      workspace: updatedAccount.workspaceId,
      transaction: DatabaseMappers.mapDatabaseTransactionToUnified(createdTransaction),
      account: DatabaseMappers.mapDatabaseAccountToUnified(updatedAccount)
    };
  } catch (error) {
    await session.abortTransaction();
    logger.error(`Error handling Graph account credit for account ${data.account_id}:`, error);
  } finally {
    session.endSession();
  }
}
interface handlePayoutSuccessData {
  account_id: string;
  account_type: string;
  amount: number;
  balance_after: number;
  balance_before: number;
  card_id: string | null;
  charge_id: string | null;
  conversion_id: string | null;
  created_at: string;
  currency: string;
  custom_reference: string | null;
  deposit_id: string | null;
  description: string;
  id: string;
  kind: string;
  linked_transaction_id: string | null;
  object_type: string;
  organisation_id: string;
  payout_id: string;
  status: string;
  type: string;
  updated_at: string;
}
async function handlePayoutSuccess(data: handlePayoutSuccessData) {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const localAccount = await IntegrationBankAccountRepo.getIntegrationAccountByProviderId(data.account_id);
    if (!localAccount) {
      logger.warn(`Graph webhook: No local account found for provider ID ${data.account_id}. Skipping sync.`);
      return;
    }
    const localTransaction = await IntegrationTransactionRepo.getIntegrationTransactionByProviderId(data.id);
    if (!localTransaction) {
      logger.warn(`Graph webhook: No local transaction found for provider transaction ID ${data.id}. Skipping sync.`);
      return;
    }
    const { transaction, account } = GraphMappers.mapGraphWebhookPayoutToTransactionAndAccount(data, localAccount);
    const updatedTransaction = await IntegrationTransactionRepo.updateIntegrationTransaction(
      localTransaction._id,
      transaction,
      session
    );

    if (!updatedTransaction) {
      throw new Error(`Failed to update transaction for payout ID ${data.id}`);
    }
    const updatedAccount = await IntegrationBankAccountRepo.updateIntegrationAccount(localAccount._id, account, session);
    if (!updatedAccount) {
      throw new Error(`Failed to update account for payout ID ${data.id}`);
    }
    await session.commitTransaction();

    logger.info(`Graph payout success: ${updatedTransaction._id}`);

    return {
      workspace: updatedAccount.workspaceId,
      transaction: DatabaseMappers.mapDatabaseTransactionToUnified(updatedTransaction),
      account: DatabaseMappers.mapDatabaseAccountToUnified(updatedAccount)
    };
  } catch (error) {
    await session.abortTransaction();
    logger.error(`Error handling Graph payout success for account ${data.account_id}:`, error);
  } finally {
    session.endSession();
  }
}

async function handlePayoutFailed(data: handlePayoutSuccessData) {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const localAccount = await IntegrationBankAccountRepo.getIntegrationAccountByProviderId(data.account_id);
    if (!localAccount) {
      logger.warn(`Graph webhook: No local account found for provider ID ${data.account_id}. Skipping sync.`);
      return;
    }
    const localTransaction = await IntegrationTransactionRepo.getIntegrationTransactionByProviderId(data.id);
    if (!localTransaction) {
      logger.warn(`Graph webhook: No local transaction found for provider transaction ID ${data.id}. Skipping sync.`);
      return;
    }
    const { transaction, account } = GraphMappers.mapGraphWebhookPayoutToTransactionAndAccount(data, localAccount);
    const updatedTransaction = await IntegrationTransactionRepo.updateIntegrationTransaction(
      localTransaction._id,
      transaction,
      session
    );

    if (!updatedTransaction) {
      throw new Error(`Failed to update transaction for payout ID ${data.id}`);
    }
    const updatedAccount = await IntegrationBankAccountRepo.updateIntegrationAccount(localAccount._id, account, session);
    if (!updatedAccount) {
      throw new Error(`Failed to update account for payout ID ${data.id}`);
    }
    await session.commitTransaction();

    logger.info(`Graph payout failed: ${updatedTransaction._id}`);

    return {
      workspace: updatedAccount.workspaceId,
      transaction: DatabaseMappers.mapDatabaseTransactionToUnified(updatedTransaction),
      account: DatabaseMappers.mapDatabaseAccountToUnified(updatedAccount)
    };
  } catch (error) {
    await session.abortTransaction();
    logger.error(`Error handling Graph payout failed for account ${data.account_id}:`, error);
  } finally {
    session.endSession();
  }
}

interface CardTransactionData {
  id: string;
  object_type: string;
  card_id: string;
  account_id: string | null;
  account_type: string | null;
  kind: string;
  deposit_id: string | null;
  payout_id: string | null;
  charge_id: string;
  linked_transaction_id: string | null;
  type: string;
  description: string;
  currency: string;
  amount: number;
  balance_before: number;
  balance_after: number;
  status: string;
  created_at: string;
  updated_at: string;
  card: {
    id: string;
    holder_id: string;
    holder_type: string;
    balance: number;
    currency: string;
    brand: string;
    label: string;
    cardholder_name: string;
    number_masked: string;
    number: string;
    exp_month: string;
    exp_year: string;
    cvv: string;
    pin: string | null;
    billing_address: BillingAddress;
    status: string;
    created_at: string;
    updated_at: string;
  };
}
async function handleCardTransaction(data: CardTransactionData) {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const localCard = await IntegrationCardRepo.getIntegrationCardByProviderId(data.card_id);
    if (!localCard) {
      logger.warn(`Graph webhook: No local card found for provider ID ${data.card_id}. Skipping sync.`);
      return;
    }

    const { transaction, card } = GraphMappers.mapGraphCardTransactionToTransactionAndCard(
      data as WebhookCardTransactionEvent,
      localCard
    );
    const createdTransaction = await IntegrationTransactionRepo.createIntegrationTransaction(transaction, session);
    if (!createdTransaction) {
      throw new Error(`Failed to create transaction for card transaction ID ${data.id}`);
    }
    const updatedCard = await IntegrationCardRepo.updateIntegrationCard(localCard._id, card, session);
    if (!updatedCard) {
      throw new Error(`Failed to update card for card transaction ID ${data.id}`);
    }
    await session.commitTransaction();

    logger.info(`Graph card transaction created: ${createdTransaction._id}`);

    return {
      workspace: updatedCard.workspaceId,
      transaction: DatabaseMappers.mapDatabaseTransactionToUnified(createdTransaction),
      card: DatabaseMappers.mapDatabaseCardToUnified(updatedCard)
    };
  } catch (error) {
    await session.abortTransaction();
    logger.error(`Error handling Graph card transaction for card ${data.card_id}:`, error);
  } finally {
    session.endSession();
  }
}
