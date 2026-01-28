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

export async function getFinancialAccountByWorkspaceIdAndId(
  workspaceId: Types.ObjectId,
  accountId: string,
  session?: ClientSession
): Promise<FinancialAccountAttributes | null> {
  const query = FinancialAccount.findOne({ workspaceId, _id: accountId, status: { $ne: 'failed' } });
  if (session) {
    query.session(session);
  }
  return await query.exec();
}
export async function getFinancialAccountsByWorkspaceId(
  workspaceId: Types.ObjectId,
  session?: ClientSession
): Promise<FinancialAccountAttributes[]> {
  const query = FinancialAccount.find({ workspaceId, status: { $ne: 'failed' } });
  if (session) {
    query.session(session);
  }
  return await query.exec();
}

export async function getFinancialAccountsByWorkspaceIdWithoutSubAccounts(
  workspaceId: Types.ObjectId,
  session?: ClientSession
): Promise<FinancialAccountAttributes[]> {
  const query = FinancialAccount.find({ workspaceId, type: { $ne: 'sub_account' }, status: { $ne: 'failed' } });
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
  const query = FinancialAccount.findOne({ workspaceId, currency, status: { $ne: 'failed' } });
  if (session) {
    query.session(session);
  }
  return await query.exec();
}

export async function getActiveFinancialAccountByWorkspaceIdAndCurrency(
  workspaceId: Types.ObjectId,
  currency: string,
  session?: ClientSession
): Promise<FinancialAccountAttributes | null> {
  const query = FinancialAccount.findOne({
    workspaceId,
    currency,
    status: 'active',
    type: 'virtual_account'
  });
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
    {
      workspaceId,
      currency: 'USD',
      status: { $nin: ['failed', 'pending'] }
    },
    {
      $inc: { balance: amount } // `+amount` is fine too if you need to coerce to number
    },
    {
      new: true // return the updated document (Mongoose)
    }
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
