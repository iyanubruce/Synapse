import FinancialAccount, { FinancialAccountAttributes } from '../models/financial-account';
import { ClientSession, Types } from 'mongoose';

export async function createFinancialAccount(
  data: Partial<FinancialAccountAttributes>,
  session?: ClientSession
): Promise<FinancialAccountAttributes> {
  const newAccount = new FinancialAccount(data);
  return session ? await newAccount.save({ session }) : await newAccount.save();
}

export async function updateFinancialAccount(
  accountId: string | Types.ObjectId,
  data: Partial<FinancialAccountAttributes>,
  session?: ClientSession
): Promise<FinancialAccountAttributes | null> {
  const query = FinancialAccount.findByIdAndUpdate(accountId, { $set: data }, { new: true });
  if (session) {
    query.session(session);
  }
  return await query.exec();
}
export async function getAllFinancialAccounts(
  limit: number = 50,
  skip: number = 0,
  session?: ClientSession
): Promise<FinancialAccountAttributes[]> {
  const query = FinancialAccount.find().limit(limit).skip(skip);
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

export async function getFinancialAccountByProviderId(
  providerId: string,
  session?: ClientSession
): Promise<FinancialAccountAttributes | null> {
  const query = FinancialAccount.findOne({ providerId });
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
export async function getFinancialAccountsByWorkspaceId(
  workspaceId: Types.ObjectId,
  session?: ClientSession
): Promise<FinancialAccountAttributes[]> {
  const query = FinancialAccount.find({ workspaceId });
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

export async function getFinancialAccountBySubAccountId(
  subAccountId: string | Types.ObjectId,
  session?: ClientSession
): Promise<FinancialAccountAttributes | null> {
  const query = FinancialAccount.findOne({ subAccountId });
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
