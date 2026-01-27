import Transaction, { TransactionAttributes } from '../models/transaction';
import { ClientSession, Types } from 'mongoose';
import { OperationType } from '../../constants/financial-account-transactions';
export async function createTransaction(
  data: {
    workspaceId: string | Types.ObjectId;
    financialAccountId: string | Types.ObjectId;
    type: 'credit' | 'debit' | 'refund';
    amount: number;
    balanceAfter: number;
    operationType: OperationType;
    description: string;
    status?: 'completed' | 'pending' | 'failed';
    metadata?: Record<string, any>;
  },
  session?: ClientSession
): Promise<TransactionAttributes> {
  const newTransaction = new Transaction(data);
  return session ? await newTransaction.save({ session }) : await newTransaction.save();
}

export async function getTransactionsByWorkspaceId(
  workspaceId: string | Types.ObjectId,
  limit: number = 50,
  skip: number = 0,
  session?: ClientSession
): Promise<TransactionAttributes[]> {
  const query = Transaction.find({ workspaceId }).sort({ createdAt: -1 }).limit(limit).skip(skip);
  if (session) {
    query.session(session);
  }
  return await query.exec();
}

export async function getTransactionsByFinancialAccountId(
  financialAccountId: string | Types.ObjectId,
  limit: number = 50,
  skip: number = 0,
  session?: ClientSession
): Promise<TransactionAttributes[]> {
  const query = Transaction.find({ financialAccountId }).sort({ createdAt: -1 }).limit(limit).skip(skip);
  if (session) {
    query.session(session);
  }
  return await query.exec();
}

export async function countTransactionsByWorkspaceId(
  workspaceId: string | Types.ObjectId,
  session?: ClientSession
): Promise<number> {
  const query = Transaction.countDocuments({ workspaceId });
  if (session) {
    query.session(session);
  }
  return await query.exec();
}

export async function countTransactionsByFinancialAccountId(
  financialAccountId: string | Types.ObjectId,
  session?: ClientSession
): Promise<number> {
  const query = Transaction.countDocuments({ financialAccountId });
  if (session) {
    query.session(session);
  }
  return await query.exec();
}

export async function getTransactionById(
  transactionId: string | Types.ObjectId,
  session?: ClientSession
): Promise<TransactionAttributes | null> {
  const query = Transaction.findById(transactionId);
  if (session) {
    query.session(session);
  }
  return await query.exec();
}
