import * as IntegrationBankAccountRepo from '../../database/repositories/integrations/account';
import * as IntegrationCardRepo from '../../database/repositories/integrations/card';
import * as GraphMappers from '../mappers/graph';
import * as DatabaseMappers from '../mappers/database';
import logger from '../../utils/logger';
import { IntegrationCardStatus } from '../../constants/integrations';
import mongoose from 'mongoose';
import * as IntegrationTransactionRepo from '../../database/repositories/integrations/transaction';
import * as FinancialAccountRepo from '../../database/repositories/financial-account';
import config from '../../config/env';

export const handleGraphWebhookEvent = async (eventData: any): Promise<any> => {
  const { event_type, data } = eventData;

  // Handle all account-related events in one block
  if (
    event_type === 'account.created' ||
    event_type === 'account.issuance.failed' ||
    event_type === 'account.migrated' ||
    event_type === 'account.closed' ||
    event_type === 'account.updated'
  ) {
    try {
      let localAccount = await IntegrationBankAccountRepo.getIntegrationAccountByProviderId(data.id);

      if (!localAccount) {
        console.warn(`Graph webhook: No local account found for provider ID ${data.id}. Event: ${event_type}. Skipping sync.`);
        return;
      }

      const databaseData = GraphMappers.mapGraphToDatabaseAccount(data, localAccount.workspaceId, localAccount.integrationUserId);

      const updatedAccount = await IntegrationBankAccountRepo.updateIntegrationAccount(localAccount._id, databaseData);

      if (!updatedAccount) {
        throw new Error(`Failed to update local account for provider ID ${data.id}`);
      }

      logger.info(`Graph account synced [${event_type}]: ${updatedAccount.providerAccountId}`);

      return {
        event_type,
        workspace: updatedAccount.workspaceId,
        account: DatabaseMappers.mapDatabaseAccountToUnified(updatedAccount)
      };
    } catch (error) {
      logger.error(`Error handling Graph webhook [${event_type}] for account ${data.id}:`, error);
    }
  } else if (
    event_type === 'card.created' ||
    event_type === 'card.issuance.failed' ||
    event_type === 'card.frozen' ||
    event_type === 'card.closed'
  ) {
    try {
      let localCard = await IntegrationCardRepo.getIntegrationCardByProviderId(data.id);

      if (!localCard) {
        console.warn(`Graph webhook: No local card found for provider ID ${data.id}. Event: ${event_type}. Skipping sync.`);
        return;
      }
      if (event_type === 'card.issuance.failed') {
        const account = await FinancialAccountRepo.getFinancialAccountByWorkspaceId(localCard.workspaceId);
        if (!account) {
          throw new Error(`Financial account for workspace ID ${localCard.workspaceId} not found.`);
        }

        const refundAmount = data.balance ? data.balance : 0;

        await FinancialAccountRepo.incrementBalance(account.id, refundAmount);
      }
      const databaseData = GraphMappers.mapGraphToDatabaseCard(data, localCard.workspaceId, localCard.integrationUserId);

      const updatedCard = await IntegrationCardRepo.updateIntegrationCard(localCard._id, {
        status: databaseData.status as IntegrationCardStatus,
        raw: databaseData.raw
      });

      if (!updatedCard) {
        throw new Error(`Failed to update local card for provider ID ${data.id}`);
      }

      logger.info(`Graph card synced [${event_type}]: ${updatedCard.providerCardId}`);

      return { event_type, workspace: updatedCard.workspaceId, card: DatabaseMappers.mapDatabaseCardToUnified(updatedCard) };
    } catch (error) {
      logger.error(`Error handling Graph webhook [${event_type}] for card ${data.id}:`, error);
    }
  } else if (event_type === 'account.credit') {
    const session = await mongoose.startSession();
    session.startTransaction();
    try {
      const localAccount = await IntegrationBankAccountRepo.getIntegrationAccountByProviderId(data.account_id);
      if (!localAccount) {
        console.warn(
          `Graph webhook: No local account found for provider ID ${data.account_id}. Event: ${event_type}. Skipping sync.`
        );
        return;
      }

      const { transaction, account } = GraphMappers.mapGraphDepositToTransactionAndAccount(data, localAccount);
      const createdTransaction = await IntegrationTransactionRepo.createIntegrationTransaction(transaction, session);

      if (!createdTransaction) {
        throw new Error(`Failed to create transaction for deposit ID ${data.deposit_id}`);
      }
      const updatedAccount = await IntegrationBankAccountRepo.updateIntegrationAccount(localAccount._id, account, session);
      if (!updatedAccount) {
        throw new Error(`Failed to update account for deposit ID ${data.deposit_id}`);
      }
      await session.commitTransaction();

      logger.info(`Graph deposit transaction created [${event_type}]: ${createdTransaction._id}`);

      return {
        event_type,
        workspace: updatedAccount.workspaceId,
        transaction: DatabaseMappers.mapDatabaseTransactionToUnified(createdTransaction),
        account: DatabaseMappers.mapDatabaseAccountToUnified(updatedAccount)
      };
    } catch (error) {
      await session.abortTransaction();
      logger.error(`Error handling Graph webhook [${event_type}] for account ${data.account_id}:`, error);
    } finally {
      session.endSession();
    }
  } else if (event_type === 'payout.success' || event_type === 'payout.failed') {
    const session = await mongoose.startSession();
    session.startTransaction();
    try {
      const localAccount = await IntegrationBankAccountRepo.getIntegrationAccountByProviderId(data.account_id);
      if (!localAccount) {
        console.warn(
          `Graph webhook: No local account found for provider ID ${data.account_id}. Event: ${event_type}. Skipping sync.`
        );
        return;
      }
      if (event_type === 'payout.failed') {
        const account = await FinancialAccountRepo.getFinancialAccountByWorkspaceId(localAccount.workspaceId);
        if (!account) {
          throw new Error(`Financial account for workspace ID ${localAccount.workspaceId} not found.`);
        }

        const refundAmount = data.amount ? Math.floor(data.amount / 100) : 0;

        await FinancialAccountRepo.incrementBalance(account.id, refundAmount);
      }
      const localTransaction = await IntegrationTransactionRepo.getIntegrationTransactionByProviderId(data.id);
      if (!localTransaction) {
        console.warn(
          `Graph webhook: No local transaction found for provider transaction ID ${data.id}. Event: ${event_type}. Skipping sync.`
        );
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

      logger.info(`Graph payout transaction updated [${event_type}]: ${updatedTransaction._id}`);

      return {
        event_type,
        workspace: updatedAccount.workspaceId,
        transaction: DatabaseMappers.mapDatabaseTransactionToUnified(updatedTransaction),
        account: DatabaseMappers.mapDatabaseAccountToUnified(updatedAccount)
      };
    } catch (error) {
      await session.abortTransaction();
      logger.error(`Error handling Graph webhook [${event_type}] for account ${data.account_id}:`, error);
    } finally {
      session.endSession();
    }
  } else if (event_type === 'card.transaction') {
    const session = await mongoose.startSession();
    session.startTransaction();
    try {
      const localCard = await IntegrationCardRepo.getIntegrationCardByProviderId(data.card_id);
      if (!localCard) {
        console.warn(`Graph webhook: No local card found for provider ID ${data.card_id}. Event: ${event_type}. Skipping sync.`);
        return;
      }

      const { transaction, card } = GraphMappers.mapGraphCardTransactionToTransactionAndCard(data, localCard);
      const createdTransaction = await IntegrationTransactionRepo.createIntegrationTransaction(transaction, session);
      if (!createdTransaction) {
        throw new Error(`Failed to create transaction for card transaction ID ${data.id}`);
      }
      const updatedCard = await IntegrationCardRepo.updateIntegrationCard(localCard._id, card, session);
      if (!updatedCard) {
        throw new Error(`Failed to update card for card transaction ID ${data.id}`);
      }
      await session.commitTransaction();

      logger.info(`Graph card transaction created [${event_type}]: ${createdTransaction._id}`);

      return {
        event_type,
        workspace: updatedCard.workspaceId,
        transaction: DatabaseMappers.mapDatabaseTransactionToUnified(createdTransaction),
        card: DatabaseMappers.mapDatabaseCardToUnified(updatedCard)
      };
    } catch (error) {
      await session.abortTransaction();
      logger.error(`Error handling Graph webhook [${event_type}] for card ${data.card_id}:`, error);
    } finally {
      session.endSession();
    }
  } else {
    logger.debug(`Ignored Graph webhook event: ${event_type}`);
  }
};
