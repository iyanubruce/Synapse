import * as UnifiedTypes from '../interfaces/unified';
import { HifiBridgeAdapter, GraphAdapter, BrailsAdapter } from '../helpers/unified';
import { getWorkspaceRouting } from './providers';
import { Types } from 'mongoose';
import logger from '../utils/logger';

// Helper to get the right adapter based on transaction category
const getAdapterForTransaction = async (
  workspaceId: string,
  transactionCategory?: string
): Promise<HifiBridgeAdapter | GraphAdapter | BrailsAdapter> => {
  // Get workspace routing
  const routing = await getWorkspaceRouting(new Types.ObjectId(workspaceId));

  // Determine provider based on transaction category
  if (transactionCategory === 'crypto_transfer' || transactionCategory === 'batch_crypto_transfer') {
    return new HifiBridgeAdapter();
  } else if (transactionCategory === 'card_transaction') {
    return new BrailsAdapter();
  } else {
    // Default to Graph for general transactions
    return new GraphAdapter();
  }
};

export const getAllTransactions = async (
  workspaceId: string,
  filters?: UnifiedTypes.ListTransactionsRequestData
): Promise<UnifiedTypes.UnifiedTransaction[]> => {
  try {
    logger.info(`Getting all transactions for workspace ${workspaceId} with filters:`, filters);

    // If no specific category, aggregate from all providers
    if (!filters?.transactionCategory || filters.transactionCategory === 'all') {
      const hifiBridge = new HifiBridgeAdapter();
      const graph = new GraphAdapter();
      const brails = new BrailsAdapter();

      const [cryptoTransactions, graphTransactions, cardTransactions] = await Promise.allSettled([
        hifiBridge.getAllTransactions(workspaceId, { ...filters, transactionCategory: 'crypto_transfer' }).catch(() => []),
        graph.getAllTransactions(workspaceId, filters).catch(() => []),
        brails.getAllTransactions(workspaceId, { ...filters, transactionCategory: 'card_transaction' }).catch(() => [])
      ]);

      const allTransactions: UnifiedTypes.UnifiedTransaction[] = [];
      if (cryptoTransactions.status === 'fulfilled') allTransactions.push(...cryptoTransactions.value);
      if (graphTransactions.status === 'fulfilled') allTransactions.push(...graphTransactions.value);
      if (cardTransactions.status === 'fulfilled') allTransactions.push(...cardTransactions.value);

      return allTransactions;
    }

    // Get adapter for specific category
    const adapter = await getAdapterForTransaction(workspaceId, filters.transactionCategory);
    const transactions = await adapter.getAllTransactions(workspaceId, filters);

    return transactions;
  } catch (error: any) {
    logger.error('Error getting all transactions:', error);
    throw error;
  }
};

export const getTransaction = async (workspaceId: string, transactionId: string): Promise<UnifiedTypes.UnifiedTransaction> => {
  try {
    logger.info(`Getting transaction ${transactionId} for workspace ${workspaceId}`);

    // Try all adapters since we don't know which provider the transaction belongs to
    const hifiBridge = new HifiBridgeAdapter();
    const graph = new GraphAdapter();
    const brails = new BrailsAdapter();

    try {
      return await hifiBridge.getTransaction(workspaceId, transactionId);
    } catch (error) {
      try {
        return await graph.getTransaction(workspaceId, transactionId);
      } catch (error) {
        return await brails.getTransaction(workspaceId, transactionId);
      }
    }
  } catch (error: any) {
    logger.error('Error getting transaction:', error);
    throw error;
  }
};

export const createCryptoTransfer = async (
  workspaceId: string,
  data: UnifiedTypes.CreateCryptoTransferInput
): Promise<UnifiedTypes.UnifiedTransaction> => {
  try {
    logger.info(`Creating crypto transfer for workspace ${workspaceId}`);

    const hifiBridge = new HifiBridgeAdapter();
    const transaction = await hifiBridge.createCryptoTransfer(workspaceId, data);

    return transaction;
  } catch (error: any) {
    logger.error('Error creating crypto transfer:', error);
    throw error;
  }
};

export const createBatchCryptoTransfer = async (
  workspaceId: string,
  data: UnifiedTypes.CreateBatchCryptoTransferInput
): Promise<UnifiedTypes.UnifiedTransaction> => {
  try {
    logger.info(`Creating batch crypto transfer for workspace ${workspaceId}`);

    const hifiBridge = new HifiBridgeAdapter();
    const transaction = await hifiBridge.createBatchCryptoTransfer(workspaceId, data);

    return transaction;
  } catch (error: any) {
    logger.error('Error creating batch crypto transfer:', error);
    throw error;
  }
};
