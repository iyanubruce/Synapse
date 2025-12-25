import * as IntegrationBankAccountRepo from '../../database/repositories/integrations/account';
import * as IntegrationCardRepo from '../../database/repositories/integrations/card';
import * as GraphMappers from '../mappers/graph';
import * as DatabaseMappers from '../mappers/database';
import logger from '../../utils/logger';
import {
  IntegrationCardStatus,
  IntegrationProvider,
  IntegrationTransactionCategory,
  IntegrationTransactionType
} from '../../constants/integrations';
import mongoose from 'mongoose';
import * as IntegrationTransactionRepo from '../../database/repositories/integrations/transaction';
import { IntegrationTransactionAttributes } from '../../database/models/integrations/transaction';
export const handleBrailWebhookEvent = async (eventData: any) => {
  const { event, data } = eventData;

  if (event === 'transaction.deposit.success') {
    const virtualAccountId = data.virtual_account_id;

    let session: mongoose.ClientSession | null = null;
    try {
      let localAccount = await IntegrationBankAccountRepo.getIntegrationAccountByProviderId(virtualAccountId);

      if (!localAccount) {
        console.warn(
          `Brail webhook: No local account found for provider ID ${virtualAccountId}. Event: ${event}. Skipping sync.`
        );
        return;
      }

      session = await mongoose.startSession();
      session.startTransaction();
      const databaseData: Partial<IntegrationTransactionAttributes> = {
        amount: parseInt(data.amount),
        currency: data.currency.toUpperCase(),
        status: data.status,
        description: data.action,
        reference: data.reference,
        integrationAccountId: localAccount._id,
        workspaceId: localAccount.workspaceId,
        integrationUserId: localAccount.integrationUserId,
        provider: IntegrationProvider.Brails, // Assuming 'brail' is a valid IntegrationProvider
        providerTransactionId: data.id,
        transactionType: IntegrationTransactionType.Credit,
        transactionCategory: IntegrationTransactionCategory.Deposit, // Assuming this is valid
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
          createdAt: data.createdAt, // Assuming data has timestamps, adjust if not
          updatedAt: data.updatedAt,
          completedAt: data.completedAt
        }
        // Add other optional fields as needed, e.g., initiatedAt, completedAt, etc.
      };

      const createdTransaction = await IntegrationTransactionRepo.createIntegrationTransaction(databaseData, session);
      if (!createdTransaction) {
        throw new Error(`Failed to create transaction for Brail deposit ${data.id}`);
      }

      const currentBalance = localAccount.balance?.current ?? 0;
      const updatedAccount = await IntegrationBankAccountRepo.updateIntegrationAccount(
        localAccount._id,
        { balance: { ...localAccount.balance, current: currentBalance + parseInt(data.amount) } },
        session
      );

      logger.info(`Brail transaction synced [${event}]: ${createdTransaction.reference}`);
      await session.commitTransaction();

      return DatabaseMappers.mapDatabaseTransactionToUnified(createdTransaction);
    } catch (error) {
      if (session) {
        await session.abortTransaction();
      }
      logger.error(`Error handling Brail webhook [${event}] for account ${virtualAccountId}:`, error);
    } finally {
      if (session) {
        await session.endSession();
      }
    }
  }
};
