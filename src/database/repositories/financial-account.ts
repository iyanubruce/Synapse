import FinancialAccount, { FinancialAccountAttributes } from '../models/financial-account';
import { ClientSession, Types } from 'mongoose';

export async function createFinancialAccount(
  data: {
    workspaceId: Types.ObjectId;
    stripeCustomerId: string;
    balance?: number;
    currency?: string;
  },
  session?: ClientSession
): Promise<FinancialAccountAttributes> {
  const query = FinancialAccount.findOneAndUpdate(
    {
      workspaceId: data.workspaceId,
      stripeCustomerId: data.stripeCustomerId,
      currency: data.currency || 'USD'
    },
    data,
    { new: true, upsert: true }
  );

  if (session) {
    query.session(session);
  }

  return await query.exec();
}

export async function updateFinancialAccount(
  accountId: string | Types.ObjectId,
  data: Partial<FinancialAccountAttributes>,
  session?: ClientSession
): Promise<FinancialAccountAttributes | null> {
  const query = FinancialAccount.findByIdAndUpdate(accountId, data, { new: true });
  if (session) {
    query.session(session);
  }
  return await query.exec();
}
export async function getFinancialAccountByStripeCustomerId(
  stripeCustomerId: string,
  session?: ClientSession
): Promise<FinancialAccountAttributes | null> {
  const query = FinancialAccount.findOne({ stripeCustomerId, currency: 'USD' });
  if (session) {
    query.session(session);
  }
  return await query.exec();
}

export async function getFinancialAccountByWorkspaceId(
  workspaceId: Types.ObjectId,
  session?: ClientSession
): Promise<FinancialAccountAttributes | null> {
  const query = FinancialAccount.findOne({ workspaceId });
  if (session) {
    query.session(session);
  }
  return await query.exec();
}

export async function getFinancialAccountByWorkspaceIdAndCurrency(
  workspaceId: Types.ObjectId,
  currency: string,
  session?: ClientSession
): Promise<FinancialAccountAttributes | null> {
  const query = FinancialAccount.findOne({ workspaceId, currency });
  if (session) {
    query.session(session);
  }
  return await query.exec();
}
export async function getFinancialAccountByStripeCustomerIdAndCurrency(
  stripeCustomerId: string,
  currency: string,
  session?: ClientSession
): Promise<FinancialAccountAttributes | null> {
  const query = FinancialAccount.findOne({ stripeCustomerId, currency });
  if (session) {
    query.session(session);
  }
  return await query.exec();
}

export async function updateBalance(
  workspaceId: string | Types.ObjectId,
  amount: number, // Rename to reflect increment
  session?: ClientSession
): Promise<FinancialAccountAttributes | null> {
  const query = FinancialAccount.findOneAndUpdate(
    { workspaceId, currency: 'USD' },
    { $inc: { balance: +amount } },
    { new: true }
  );

  if (session) {
    query.session(session);
  }

  return await query.exec();
}

export async function deductFromFinancialAccount(
  accountId: string | Types.ObjectId,
  amount: number,
  session?: ClientSession
): Promise<FinancialAccountAttributes | null> {
  const query = FinancialAccount.findOneAndUpdate(
    { _id: accountId, balance: { $gte: amount } },
    { $inc: { balance: -amount } },
    { new: true }
  );

  if (session) {
    query.session(session);
  }

  return await query.exec();
}

export async function incrementBalance(
  accountId: string | Types.ObjectId,
  amount: number,
  session?: ClientSession
): Promise<FinancialAccountAttributes | null> {
  const query = FinancialAccount.findOneAndUpdate({ _id: accountId }, { $inc: { balance: +amount } }, { new: true });

  if (session) {
    query.session(session);
  }

  return await query.exec();
}

export async function setBalance(
  workspaceId: string | Types.ObjectId,
  balance: number,
  session?: ClientSession
): Promise<FinancialAccountAttributes | null> {
  const query = FinancialAccount.findOneAndUpdate({ workspaceId, currency: 'USD' }, { balance }, { new: true });

  if (session) {
    query.session(session);
  }

  return await query.exec();
}

export async function updateStatus(
  workspaceId: string | Types.ObjectId,
  status: 'active' | 'suspended' | 'closed',
  session?: ClientSession
): Promise<FinancialAccountAttributes | null> {
  const query = FinancialAccount.findOneAndUpdate({ workspaceId }, { status }, { new: true });
  if (session) {
    query.session(session);
  }
  return await query.exec();
}

export async function getFinancialAccountById(
  accountId: string | Types.ObjectId,
  session?: ClientSession
): Promise<FinancialAccountAttributes | null> {
  const query = FinancialAccount.findById(accountId);
  if (session) {
    query.session(session);
  }
  return await query.exec();
}
