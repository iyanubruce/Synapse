import * as FinancialAccountRepo from '../database/repositories/financial-account';
import mongoose, { Types } from 'mongoose';
import { BadRequestError } from '../errors';
import { exchangeRates } from '../constants/exchange-rates';
import * as FinancialAccountTransactionRepo from '../database/repositories/transaction';
import { OperationType } from '../constants/financial-account-transactions';

const validateCurrencyConversion = (fromCurrency: string, targetCurrency: string): { from: string; to: string } => {
  if (fromCurrency === targetCurrency) {
    throw new BadRequestError('From and To currencies cannot be the same');
  }

  const from = fromCurrency.toUpperCase();
  const to = targetCurrency.toUpperCase();

  const isNGNInvolved = from === 'NGN' || to === 'NGN';

  if (!isNGNInvolved) {
    throw new BadRequestError(
      `Direct conversion between ${from} and ${to} is not supported. Only conversions between NGN and other currencies are allowed.`
    );
  }

  return { from, to };
};

export const getVirtualAccounts = async (workspaceId: Types.ObjectId) => {
  const accounts = await FinancialAccountRepo.getFinancialAccountsByWorkspaceIdWithoutSubAccounts(workspaceId);
  return accounts;
};

export const getVirtualAccountById = async (workspaceId: Types.ObjectId, accountId: string) => {
  const account = await FinancialAccountRepo.getFinancialAccountByWorkspaceIdAndId(workspaceId, accountId);
  if (!account) {
    throw new BadRequestError('Virtual account not found');
  }
  let subAccount;

  if (account.subAccountId) {
    subAccount = await FinancialAccountRepo.getFinancialAccountById(account.subAccountId);
  }

  return { account, subAccount: subAccount ? subAccount : null };
};

export const getExchangeRate = async (fromCurrency: string, targetCurrency: string) => {
  const { from, to } = validateCurrencyConversion(fromCurrency, targetCurrency);

  let rate: number;
  if (from === 'NGN') {
    rate = 1 / exchangeRates[to];
  } else {
    rate = exchangeRates[from];
  }
  return rate;
};

export const convertCurrency = async (
  workspaceId: Types.ObjectId,
  fromCurrency: string,
  targetCurrency: string,
  amount: number
) => {
  const { from, to } = validateCurrencyConversion(fromCurrency, targetCurrency);

  const fromAccount = await FinancialAccountRepo.getActiveFinancialAccountByWorkspaceIdAndCurrency(workspaceId, from);
  const toAccount = await FinancialAccountRepo.getActiveFinancialAccountByWorkspaceIdAndCurrency(workspaceId, to);

  if (!fromAccount) {
    throw new BadRequestError(`No financial account found for currency: ${from}`);
  }
  if (!toAccount) {
    throw new BadRequestError(`No financial account found for currency: ${to}`);
  }
  if (fromAccount.balance < amount) {
    throw new BadRequestError(`Insufficient balance in ${from} account`);
  }

  let rate: number;
  if (from === 'NGN') {
    rate = 1 / exchangeRates[to];
  } else {
    rate = exchangeRates[from];
  }

  const convertedAmount = Math.floor(amount * rate * 100) / 100;

  const session = await mongoose.startSession();
  try {
    await session.withTransaction(async () => {
      await FinancialAccountRepo.deductFromFinancialAccount(fromAccount._id, amount, session);
      await FinancialAccountRepo.incrementBalance(toAccount._id, convertedAmount, session);
      await FinancialAccountTransactionRepo.createTransaction(
        {
          workspaceId: fromAccount.workspaceId,
          financialAccountId: fromAccount._id,
          type: 'debit',
          amount,
          balanceAfter: fromAccount.balance - amount,
          operationType: OperationType.CURRENCY_CONVERSION,
          description: `Converted ${amount} ${from} to ${convertedAmount} ${to}`,
          status: 'completed'
        },
        session
      );
      await FinancialAccountTransactionRepo.createTransaction(
        {
          workspaceId: toAccount.workspaceId,
          financialAccountId: toAccount._id,
          type: 'credit',
          amount: convertedAmount,
          balanceAfter: toAccount.balance + convertedAmount,
          operationType: OperationType.CURRENCY_CONVERSION,
          description: `Converted ${amount} ${from} to ${convertedAmount} ${to}`,
          status: 'completed'
        },
        session
      );
    });
  } catch (error) {
    throw new Error('Currency conversion failed: ' + (error as Error).message);
  } finally {
    session.endSession();
  }
  return convertedAmount;
};

export const getWorkspaceTransactionHistory = async (workspaceId: Types.ObjectId, limit: number, page: number) => {
  const skip = (page - 1) * limit;
  const transactions = await FinancialAccountTransactionRepo.getTransactionsByWorkspaceId(workspaceId, limit, skip);
  const totalCount = await FinancialAccountTransactionRepo.countTransactionsByWorkspaceId(workspaceId);
  const itemsPerPage = limit;
  return {
    transactions: transactions ? transactions : [],
    totalCount: totalCount ? totalCount : 0,
    page,
    itemsPerPage,
    hasNextPage: page * itemsPerPage < totalCount
  };
};

export const getFinancialAccountTransactionHistory = async (
  financialAccountId: Types.ObjectId,
  workspaceId: Types.ObjectId,
  limit: number,
  page: number
) => {
  const account = await FinancialAccountRepo.getFinancialAccountByWorkspaceIdAndId(workspaceId, financialAccountId.toString());
  if (!account) {
    throw new BadRequestError('Financial account not found or does not belong to the workspace');
  }

  const skip = (page - 1) * limit;
  const transactions = await FinancialAccountTransactionRepo.getTransactionsByFinancialAccountId(financialAccountId, limit, skip);
  const totalCount = await FinancialAccountTransactionRepo.countTransactionsByFinancialAccountId(financialAccountId);
  const itemsPerPage = limit;
  return {
    transactions: transactions ? transactions : [],
    totalCount: totalCount ? totalCount : 0,
    page,
    itemsPerPage,
    hasNextPage: page * itemsPerPage < totalCount
  };
};
