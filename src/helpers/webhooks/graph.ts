import * as IntegrationBankAccountRepo from '../../database/repositories/integrations/account';
import * as IntegrationCardRepo from '../../database/repositories/integrations/card';
import * as IntegrationTransactionRepo from '../../database/repositories/integrations/transaction';
import * as GraphMappers from '../mappers/graph';
import * as DatabaseMappers from '../mappers/database';
import logger from '../../utils/logger';
import { IntegrationCardStatus } from '../../constants/integrations';
import mongoose, { ClientSession } from 'mongoose';
import * as FinancialAccountRepo from '../../database/repositories/financial-account';
import { exchangeRates } from '../../constants/exchange-rates';
import * as Redis from '../../utils/redis';
import { publishMessage, QUEUES } from '../../utils/amqp-client';
import {
  createNgnAccountLabel,
  createEurAccountLabel,
  createEurSubAccountLabel,
  createGbpSubAccountLabel,
  createUsdAccountLabel,
  createUsdSubAccountLabel
} from '../create-virtual-accounts';
import {
  AccountRecord,
  BankAccountRecord,
  CardRecord,
  WebhookAccountCreditEvent,
  WebhookCardTransactionEvent
} from '../../interfaces/graph';
import { findExistingComplianceProfile } from '../../database/repositories/compliance';
import { createTransaction } from '../../database/repositories/transaction';
import { OperationType } from '../../constants/financial-account-transactions';

const convertCurrencyFromNgnToOther = async (amountInNgn: number, targetCurrency: string): Promise<number> => {
  const rate = exchangeRates[targetCurrency];
  if (!rate) {
    throw new Error(`Unsupported target currency: ${targetCurrency}`);
  }
  return amountInNgn / rate;
};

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

interface BillingAddress {
  address_type: string;
  city: string;
  country: string;
  line1: string;
  line2: string;
  postal_code: string;
  state: string;
}

interface MigrationMeta {
  previous: string | null;
  next: string | null;
  balance_brought: number;
  balance_carried: number;
  balance_refunded: number;
}

interface AccountCreatedData {
  id: string;
  holder_id: string;
  holder_type: string;
  label: string;
  account_name: string;
  account_number: string;
  routing_number?: string;
  routing_options?: {
    routing_number: string | null;
    supported_rails: string[];
  };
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
    const account = await FinancialAccountRepo.getFinancialAccountByProviderId(data.id);
    if (account) {
      logger.info(`Graph account created event received for financial account with provider Id ${data.id}`);
      await FinancialAccountRepo.updateFinancialAccount(account._id, {
        bankName: data.bank_name,
        accountName: data.account_name,
        accountNumber: data.account_number,
        metadata: {
          ...(data.label ? { label: data.label } : {}),
          ...(data.type ? { type: data.type } : {}),
          ...(data.bank_address ? { bankAddress: data.bank_address } : {}),
          ...(data.bank_code ? { bankCode: data.bank_code } : {}),
          ...(data.routing_number || data.routing_options?.routing_number
            ? { routingNumber: data.routing_number || data.routing_options?.routing_number }
            : {})
        },
        status: 'active'
      });

      return;
    }
    let localAccount = await IntegrationBankAccountRepo.getIntegrationAccountByProviderId(data.id);

    if (!localAccount) {
      logger.warn(`Graph webhook: No local account found for provider ID ${data.id}. Skipping sync.`);
      return;
    }

    const databaseData = GraphMappers.mapGraphToDatabaseAccount(
      data as unknown as BankAccountRecord,
      localAccount.workspaceId,
      localAccount.integrationUserId
    );

    const updatedAccount = await IntegrationBankAccountRepo.updateIntegrationAccount(localAccount._id, databaseData);

    if (!updatedAccount) {
      throw new Error(`Failed to update local account for provider ID ${data.id}`);
    }

    logger.info(`Graph account created: ${updatedAccount.providerAccountId}`);

    return {
      event_type: 'account.created',
      workspace: updatedAccount.workspaceId,
      account: DatabaseMappers.mapDatabaseAccountToUnified(updatedAccount)
    };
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

async function handleAccountIssuanceFailed(data: AccountIssuanceFailedData) {
  try {
    const account = await FinancialAccountRepo.getFinancialAccountByProviderId(data.id);
    if (account) {
      await FinancialAccountRepo.updateFinancialAccount(account._id, { status: 'failed' });
      switch (account.currency) {
        case 'NGN':
          if (account.type === 'sub_account') {
            const parentAccount = await FinancialAccountRepo.getFinancialAccountBySubAccountId(account.subAccountId!);
            if (parentAccount) {
              switch (parentAccount.currency) {
                case 'USD':
                  await Redis.del(createUsdSubAccountLabel(account.workspaceId.toString()));
                  break;
                case 'EUR':
                  await Redis.del(createEurSubAccountLabel(account.workspaceId.toString()));
                  break;
                case 'GBP':
                  await Redis.del(createGbpSubAccountLabel(account.workspaceId.toString()));
                  break;
                default:
                  throw new Error(`Unsupported parent account currency: ${parentAccount.currency}`);
              }
            }
          } else {
            await Redis.del(createNgnAccountLabel(account.workspaceId.toString()));
          }
          break;
        case 'USD':
          await Redis.del(createUsdAccountLabel(account.workspaceId.toString()));
          break;
        case 'EUR':
          await Redis.del(createEurAccountLabel(account.workspaceId.toString()));
          break;
        default:
          throw new Error(`Unsupported account currency: ${account.currency}`);
      }
      const complianceProfile = await findExistingComplianceProfile(account.workspaceId);
      await publishMessage(QUEUES.CreateVirtualAccount, {
        workspaceId: account.workspaceId.toString(),
        businessName: complianceProfile ? complianceProfile.businessName : 'Default Business Name',
        currency: account.currency
      });
      logger.info(`Graph account issuance failed event received, but account already exists: ${data.id}`);
      return;
    }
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

    return {
      event_type: 'account.issuance.failed',
      workspace: updatedAccount.workspaceId,
      account: DatabaseMappers.mapDatabaseAccountToUnified(updatedAccount)
    };
  } catch (error) {
    logger.error(`Error handling Graph account issuance failed for account ${data.id}:`, error);
  }
}

export interface AccountMigratedData {
  id: string;
  holder_id: string;
  holder_type: string;
  label: string;
  account_name: string;
  account_number: string;
  routing_number?: string;
  routing_options?: {
    routing_number: string | null;
    supported_rails: string[];
  }[];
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
    let localAccount = await IntegrationBankAccountRepo.getIntegrationAccountByProviderId(data.migration_meta.previous as string);

    if (!localAccount) {
      logger.warn(`Graph webhook: No local account found for provider ID ${data.id}. Skipping sync.`);
      return;
    }

    const databaseData = GraphMappers.mapAccountMigratedEventToDatabaseAccountUpdate(data);

    const updatedAccount = await IntegrationBankAccountRepo.updateIntegrationAccount(localAccount._id, databaseData);

    if (!updatedAccount) {
      throw new Error(`Failed to update local account for provider ID ${data.id}`);
    }

    logger.info(`Graph account migrated: ${updatedAccount.providerAccountId}`);

    return {
      event_type: 'account.migrated',
      workspace: updatedAccount.workspaceId,
      account: DatabaseMappers.mapDatabaseAccountToUnified(updatedAccount)
    };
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

    return {
      event_type: 'account.closed',
      workspace: updatedAccount.workspaceId,
      account: DatabaseMappers.mapDatabaseAccountToUnified(updatedAccount)
    };
  } catch (error) {
    logger.error(`Error handling Graph account closed for account ${data.id}:`, error);
  }
}

async function handleAccountUpdated(data: AccountCreatedData) {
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

    logger.info(`Graph account updated: ${updatedAccount.providerAccountId}`);

    return {
      event_type: 'account.updated',
      workspace: updatedAccount.workspaceId,
      account: DatabaseMappers.mapDatabaseAccountToUnified(updatedAccount)
    };
  } catch (error) {
    logger.error(`Error handling Graph account updated for account ${data.id}:`, error);
  }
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

    return {
      event_type: 'card.created',
      workspace: updatedCard.workspaceId,
      card: DatabaseMappers.mapDatabaseCardToUnified(updatedCard)
    };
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

    const account = await FinancialAccountRepo.getFinancialAccountByWorkspaceId(localCard.workspaceId);
    if (!account) {
      throw new Error(`Financial account for workspace ID ${localCard.workspaceId} not found.`);
    }

    const refundAmount = data.balance ? data.balance : 0;
    await FinancialAccountRepo.incrementBalance(account.id, refundAmount);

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

    return {
      event_type: 'card.issuance.failed',
      workspace: updatedCard.workspaceId,
      card: DatabaseMappers.mapDatabaseCardToUnified(updatedCard)
    };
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
      data as unknown as CardRecord,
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

    return {
      event_type: 'card.frozen',
      workspace: updatedCard.workspaceId,
      card: DatabaseMappers.mapDatabaseCardToUnified(updatedCard)
    };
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

    return {
      event_type: 'card.closed',
      workspace: updatedCard.workspaceId,
      card: DatabaseMappers.mapDatabaseCardToUnified(updatedCard)
    };
  } catch (error) {
    logger.error(`Error handling Graph card closed for card ${data.id}:`, error);
  }
}

interface DepositPayer {
  account_number: string | null;
  bank_name: string;
  name: string;
  routing_number: string;
  routing_type: string;
  trace_number: string;
}

interface DepositData {
  id: string;
  account_id: string;
  amount: number;
  amount_settled: number;
  created_at: string;
  currency: string;
  fee: number;
  payer: DepositPayer;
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

interface AccountResolution {
  financialAccount: any;
  isSubAccountFlow: boolean;
  parentAccount?: any;
  localAccount?: any; // present only for integration/webhook path
}

async function resolveTargetAccount(providerAccountId: string, session: ClientSession): Promise<AccountResolution | null> {
  let financialAccount = await FinancialAccountRepo.getFinancialAccountByProviderId(providerAccountId);

  if (financialAccount) {
    let parentAccount: any | undefined;
    let isSubAccountFlow = false;

    if (financialAccount.type === 'sub_account') {
      isSubAccountFlow = true;
      if (!financialAccount.subAccountId) {
        throw new Error(`Sub-account ${financialAccount._id} missing subAccountId`);
      }
      parentAccount = await FinancialAccountRepo.getFinancialAccountBySubAccountId(financialAccount.subAccountId);
      if (!parentAccount) {
        throw new Error(`Parent account not found for sub-account ${financialAccount._id}`);
      }
      // Credit goes to PARENT account (business rule)
      return {
        financialAccount: parentAccount,
        isSubAccountFlow: true,
        parentAccount
      };
    }

    // Regular main account
    return {
      financialAccount,
      isSubAccountFlow: false
    };
  }

  const localAccount = await IntegrationBankAccountRepo.getIntegrationAccountByProviderId(providerAccountId, session);
  if (!localAccount) {
    return null;
  }

  financialAccount = await FinancialAccountRepo.getFinancialAccountByWorkspaceIdAndCurrency(
    localAccount.workspaceId,
    localAccount?.currency!.toUpperCase()
  );

  if (!financialAccount) {
    throw new Error(`No financial account found for workspace ${localAccount.workspaceId} and currency ${localAccount.currency}`);
  }

  return {
    financialAccount,
    isSubAccountFlow: false,
    localAccount
  };
}

async function normalizeAmountToMajorUnits(
  amountMinor: number | undefined,
  isSubAccountFlow: boolean,
  currency: string
): Promise<number> {
  if (amountMinor == null || amountMinor <= 0) return 0;

  const amountInMajor = amountMinor / 100;
  if (isSubAccountFlow && currency.toUpperCase() !== 'NGN') {
    return await convertCurrencyFromNgnToOther(amountInMajor, currency);
  }
  return Math.floor(amountInMajor * 100) / 100;
}

async function handleAccountCredit(data: AccountCreditData) {
  const session = await mongoose.startSession();

  try {
    const resolution = await resolveTargetAccount(data.account_id, session);
    if (!resolution) {
      logger.warn(`No account found for provider ID ${data.account_id}`);
      throw new Error(`No account found for provider ID ${data.account_id}`);
    }

    const { financialAccount, isSubAccountFlow, parentAccount, localAccount } = resolution;

    const creditAmount = await normalizeAmountToMajorUnits(data.amount, isSubAccountFlow, financialAccount.currency);

    let createdTransaction: any;
    let updatedIntegrationAccount: any;

    await session.withTransaction(async () => {
      const updatedFinancialAccount = await FinancialAccountRepo.incrementBalance(financialAccount.id, creditAmount, session);

      if (!updatedFinancialAccount) {
        throw new Error(`Failed to increment balance for account ${financialAccount.id}`);
      }

      await createTransaction(
        {
          workspaceId: financialAccount.workspaceId,
          financialAccountId: financialAccount._id,
          type: 'credit',
          amount: creditAmount,
          balanceAfter: updatedFinancialAccount.balance,
          operationType: OperationType.DEPOSIT,
          description: isSubAccountFlow
            ? `Credit to sub-account ${financialAccount._id} for deposit ${data.deposit_id}`
            : `Credit to account ${financialAccount._id} for deposit ${data.deposit_id}`,
          status: 'completed',
          metadata: {
            graphAccountCreditId: data.id,
            originalAmount: data.amount,
            ...(isSubAccountFlow && parentAccount ? { parentAccountId: parentAccount._id.toString() } : {})
          }
        },
        session
      );

      if (localAccount) {
        const { transaction, account: mappedAccount } = GraphMappers.mapGraphDepositToTransactionAndAccount(
          data as unknown as WebhookAccountCreditEvent,
          localAccount
        );

        await IntegrationTransactionRepo.createIntegrationTransaction(transaction, session);
        await IntegrationBankAccountRepo.updateIntegrationAccount(localAccount._id, mappedAccount, session);

        createdTransaction = await IntegrationTransactionRepo.findLatestByProviderTransactionId(data.deposit_id, session);
        updatedIntegrationAccount = await IntegrationBankAccountRepo.getIntegrationAccountById(localAccount._id, session);

        if (!createdTransaction || !updatedIntegrationAccount) {
          throw new Error('Post-transaction fetch failed for integration response');
        }
      }
    });

    logger.info(`Credit processed successfully for financial account ${financialAccount._id}`, {
      amount: creditAmount,
      currency: financialAccount.currency,
      depositId: data.deposit_id
    });

    // 4. Return structured response only for integration path (e.g., webhook handler)
    if (localAccount) {
      return {
        event_type: 'account.credit',
        workspace: updatedIntegrationAccount.workspaceId,
        transaction: DatabaseMappers.mapDatabaseTransactionToUnified(createdTransaction),
        account: DatabaseMappers.mapDatabaseAccountToUnified(updatedIntegrationAccount)
      };
    }

    return; // non-integration paths return void
  } catch (err) {
    logger.error('Critical failure during account credit', {
      error: err instanceof Error ? err.message : 'Unknown error',
      stack: err instanceof Error ? err.stack : undefined,
      data
    });
    throw err; // Re-throw to allow retry or upstream handling
  } finally {
    await session.endSession();
  }
}

interface PayoutData {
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
async function handlePayoutSuccess(data: PayoutData) {
  const session = await mongoose.startSession();
  try {
    const localTransaction = await IntegrationTransactionRepo.getIntegrationTransactionByProviderTransactionId(data.id);

    if (!localTransaction) {
      logger.warn(`Graph webhook: No local transaction found for provider transaction ID ${data.id}. Skipping sync.`);
      throw new Error(`No local transaction found for provider transaction ID ${data.id}`);
    }

    return await session.withTransaction(async () => {
      const transaction = GraphMappers.mapGraphWebhookPayoutToTransaction(data, localTransaction.workspaceId);
      const updatedTransaction = await IntegrationTransactionRepo.updateIntegrationTransaction(
        localTransaction._id,
        transaction,
        session
      );

      if (!updatedTransaction) {
        throw new Error(`Failed to update transaction for payout ID ${data.id}`);
      }

      logger.info(`Graph payout success: ${updatedTransaction._id}`);

      return {
        event_type: 'payout.success',
        workspace: localTransaction.workspaceId,
        transaction: DatabaseMappers.mapDatabaseTransactionToUnified(updatedTransaction)
      };
    });
  } catch (error) {
    logger.error(`Error handling Graph payout success for account ${data.account_id}:`, error);
    throw error;
  } finally {
    await session.endSession();
  }
}

async function handlePayoutFailed(data: PayoutData) {
  const session = await mongoose.startSession();
  try {
    const localTransaction = await IntegrationTransactionRepo.getIntegrationTransactionByProviderTransactionId(data.id);
    if (!localTransaction) {
      logger.warn(`Graph webhook: No local transaction found for provider transaction ID ${data.id}. Skipping sync.`);
      throw new Error(`No local transaction found for provider transaction ID ${data.id}`);
    }
    const account = await FinancialAccountRepo.getFinancialAccountByWorkspaceId(localTransaction.workspaceId);
    if (!account) {
      throw new Error(`Financial account for workspace ID ${localTransaction.workspaceId} not found.`);
    }

    const refundAmount = data.amount ? Math.floor((data.amount / 100) * 100) / 100 : 0;

    const transaction = GraphMappers.mapGraphWebhookPayoutToTransaction(data, localTransaction.workspaceId);
    let updatedTransaction: any;
    await session.withTransaction(async () => {
      const updatedAccount = await FinancialAccountRepo.incrementBalance(account.id, refundAmount, session);
      if (!updatedAccount) {
        throw new Error(`Failed to increment balance for account ${account.id}`);
      }

      updatedTransaction = await IntegrationTransactionRepo.updateIntegrationTransaction(
        localTransaction._id,
        transaction,
        session
      );
      await createTransaction(
        {
          workspaceId: account.workspaceId,
          financialAccountId: account._id,
          type: 'credit',
          amount: refundAmount,
          balanceAfter: updatedAccount.balance,
          operationType: OperationType.PAYOUT_REFUND,
          description: `Refund for failed payout ${data.id}`,
          status: 'completed',
          metadata: {
            graphPayoutId: data.id,
            originalAmount: data.amount
          }
        },
        session
      );
    });

    if (!updatedTransaction) {
      throw new Error(`Failed to update transaction for payout ID ${data.id}`);
    }

    logger.info(`Graph payout failed: ${updatedTransaction?._id!}`);

    return {
      event_type: 'payout.failed',
      workspace: localTransaction.workspaceId,
      transaction: DatabaseMappers.mapDatabaseTransactionToUnified(updatedTransaction)
    };
  } catch (error) {
    logger.error(`Error handling Graph payout failed for account ${data.account_id}:`, error);
  } finally {
    await session.endSession();
  }
}

interface CardTransactionCardData {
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
  card: CardTransactionCardData;
}

async function handleCardTransaction(data: CardTransactionData) {
  const session = await mongoose.startSession();
  try {
    return await session.withTransaction(async () => {
      const localCard = await IntegrationCardRepo.getIntegrationCardByProviderId(data.card_id, session);
      if (!localCard) {
        logger.warn(`Graph webhook: No local card found for provider ID ${data.card_id}. Skipping sync.`);
        throw new Error(`No local card found for provider ID ${data.card_id}`);
      }

      const { transaction, card } = GraphMappers.mapGraphCardTransactionToTransactionAndCard(
        data as unknown as WebhookCardTransactionEvent,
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

      logger.info(`Graph card transaction created: ${createdTransaction._id}`);

      return {
        event_type: 'card.transaction',
        workspace: updatedCard.workspaceId,
        transaction: DatabaseMappers.mapDatabaseTransactionToUnified(createdTransaction),
        card: DatabaseMappers.mapDatabaseCardToUnified(updatedCard)
      };
    });
  } catch (error) {
    logger.error(`Error handling Graph card transaction for card ${data.card_id}:`, error);
    throw error;
  } finally {
    await session.endSession();
  }
}
