import dotenv from 'dotenv';
import config from '../config/env';
import connectDB from '../config/database';
import logger from '../utils/logger';
import FinancialAccount, { FinancialAccountAttributes } from '../database/models/financial-account';
import { createAllProviderAccounts } from '../helpers/create-virtual-accounts';
import { findExistingComplianceProfile } from '../database/repositories/compliance';
import { status } from '../constants/compliance-profile';
import { init } from '../utils/redis';
import Redis from 'ioredis';
import mongoose from 'mongoose';
import * as FinancialAccountRepo from '../database/repositories/financial-account';
import { CurrencyEnum } from '../database/models/financial-account';
import { ObjectId } from 'mongodb';

init(new Redis(config.redis));

dotenv.config();
const BATCH_SIZE = 50;

if (process.argv.includes('--help')) {
  logger.info(`
        Use example query format to convert Stripe accounts to virtual accounts:
        "npx ts-node src/scripts/convert-stripe-accounts-to-virtual-accounts.ts"
        e.g., npx ts-node src/scripts/convert-stripe-accounts-to-virtual-accounts.ts
    `);
  process.exit();
}

const fetchNextBatch = async (page: number): Promise<FinancialAccountAttributes[]> => {
  const skip = (page - 1) * BATCH_SIZE;
  console.log(`Fetching financial accounts with Stripe customers (Page ${page})...`);
  const accounts = await FinancialAccount.find({ stripeCustomerId: { $exists: true } })
    .limit(BATCH_SIZE)
    .skip(skip);
  console.log(`Fetched ${accounts.length} financial accounts with Stripe customers (Page ${page})`);
  return accounts;
};

const processAccountConversion = async (account: FinancialAccountAttributes) => {
  try {
    const complianceProfile = await findExistingComplianceProfile(account.workspaceId);
    if (!complianceProfile) {
      logger.error(`Compliance profile not found for account with workspaceId: ${account.workspaceId}`);
      return;
    }
    if (complianceProfile.status !== status.Verified) {
      logger.error(`Compliance profile not verified for account with workspaceId: ${account.workspaceId}`);
      return;
    }

    // Check if virtual accounts already exist to prevent duplicates and infinite loop
    const existingVirtualAccounts = await FinancialAccount.countDocuments({
      workspaceId: account.workspaceId,
      type: 'virtual_account'
    });

    if (existingVirtualAccounts > 0) {
      logger.warn(`Virtual accounts already exist for workspace ${account.workspaceId}. Deleting Stripe account and skipping.`);
      await FinancialAccount.deleteOne({ _id: account._id });
      return;
    }

    logger.info(`Creating virtual accounts for workspace ${account.workspaceId}`);
    const { ngn, usd, eur, gbp } = await createAllProviderAccounts(account.workspaceId.toString());

    const ngnVirtualAccount = ngn;
    const usdVirtualAccount = usd.va;
    const ngnSubAccountForUsd = usd.sub;
    const euroVirtualAccount = eur.va;
    const ngnSubAccountForEuro = eur.sub;
    const ngnSubAccountForGbp = gbp.sub;

    const session = await mongoose.startSession();
    try {
      if (account.currency === CurrencyEnum.USD) {
        await session.withTransaction(async () => {
          // Save NGN Virtual Account

          await FinancialAccountRepo.createFinancialAccount(
            {
              workspaceId: new ObjectId(account.workspaceId),
              providerId: ngnVirtualAccount.id,
              balance: 0,
              accountName: ngnVirtualAccount.account_name || 'accName' + crypto.randomUUID(),
              accountNumber: ngnVirtualAccount.account_number || 'accNumber' + crypto.randomUUID(),
              bankName: ngnVirtualAccount.bank_name || 'bankName' + crypto.randomUUID(),
              currency: CurrencyEnum.NGN,
              metadata: {
                label: ngnVirtualAccount.label,
                type: ngnVirtualAccount.type || '',
                address: ngnVirtualAccount.bank_address || '',
                status: ngnVirtualAccount.status || ''
              },
              type: 'virtual_account'
            },
            session
          );

          // Save USD Virtual Account and its NGN Sub Account

          const ngnSubAccountForUsdDoc = await FinancialAccountRepo.createFinancialAccount(
            {
              workspaceId: new ObjectId(account.workspaceId),
              providerId: ngnSubAccountForUsd.id,
              balance: 0,
              accountName: ngnSubAccountForUsd.account_name || 'accName' + crypto.randomUUID(),
              accountNumber: ngnSubAccountForUsd.account_number || 'accNumber' + crypto.randomUUID(),
              bankName: ngnSubAccountForUsd.bank_name || 'bankName' + crypto.randomUUID(),
              currency: CurrencyEnum.NGN,
              metadata: {
                label: ngnSubAccountForUsd.label,
                type: ngnSubAccountForUsd.type || '',
                address: ngnSubAccountForUsd.bank_address || '',
                bankCode: ngnSubAccountForUsd.bank_code || ''
              },
              type: 'sub_account'
            },
            session
          );

          // Update existing USD account to virtual account (preserving balance)
          await FinancialAccountRepo.createFinancialAccount(
            {
              workspaceId: new ObjectId(account.workspaceId),
              providerId: usdVirtualAccount.id,
              balance: account.balance,
              subAccountId: ngnSubAccountForUsdDoc._id,
              accountName: usdVirtualAccount.account_name || 'accName' + crypto.randomUUID(),
              accountNumber: usdVirtualAccount.account_number || 'accNumber' + crypto.randomUUID(),
              bankName: usdVirtualAccount.bank_name || 'bankName' + crypto.randomUUID(),
              currency: CurrencyEnum.USD,
              metadata: {
                label: usdVirtualAccount.label,
                type: usdVirtualAccount.type || '',
                address: usdVirtualAccount.bank_address || '',
                bankCode: usdVirtualAccount.bank_code || '',
                bankAddress: usdVirtualAccount.bank_address || '',
                routingNumber: usdVirtualAccount.routing_number || ''
              },
              type: 'virtual_account'
            },
            session
          );

          // Save Euro Virtual Account and its NGN Sub Account

          const ngnSubAccountForEuroDoc = await FinancialAccountRepo.createFinancialAccount(
            {
              workspaceId: new ObjectId(account.workspaceId),
              providerId: ngnSubAccountForEuro.id,
              balance: 0,
              accountName: ngnSubAccountForEuro.account_name || 'accName' + crypto.randomUUID(),
              accountNumber: ngnSubAccountForEuro.account_number || 'accNumber' + crypto.randomUUID(),
              bankName: ngnSubAccountForEuro.bank_name || 'bankName' + crypto.randomUUID(),
              currency: CurrencyEnum.NGN,
              metadata: {
                label: ngnSubAccountForEuro.label,
                type: ngnSubAccountForEuro.type || '',
                address: ngnSubAccountForEuro.bank_address || '',
                bankCode: ngnSubAccountForEuro.bank_code || ''
              },
              type: 'sub_account'
            },
            session
          );

          await FinancialAccountRepo.createFinancialAccount(
            {
              workspaceId: new ObjectId(account.workspaceId),
              providerId: euroVirtualAccount.id,
              balance: 0,
              subAccountId: ngnSubAccountForEuroDoc._id,
              accountName: euroVirtualAccount.account_name || 'accName' + crypto.randomUUID(),
              accountNumber: euroVirtualAccount.account_number || 'accNumber' + crypto.randomUUID(),
              bankName: euroVirtualAccount.bank_name || 'bankName' + crypto.randomUUID(),
              currency: CurrencyEnum.EUR,
              metadata: {
                label: euroVirtualAccount.label,
                type: euroVirtualAccount.type || '',
                address: euroVirtualAccount.bank_address || '',
                bankCode: euroVirtualAccount.bank_code || '',
                bankAddress: euroVirtualAccount.bank_address || '',
                routingNumber: euroVirtualAccount.routing_number || ''
              },
              type: 'virtual_account'
            },
            session
          );

          // Save GBP Virtual Account and its NGN Sub Account

          const ngnSubAccountForGbpDoc = await FinancialAccountRepo.createFinancialAccount(
            {
              workspaceId: new ObjectId(account.workspaceId),
              providerId: ngnSubAccountForGbp.id,
              balance: 0,
              accountName: ngnSubAccountForGbp.account_name || 'accName' + crypto.randomUUID(),
              accountNumber: ngnSubAccountForGbp.account_number || 'accNumber' + crypto.randomUUID(),
              bankName: ngnSubAccountForGbp.bank_name || 'bankName' + crypto.randomUUID(),
              currency: CurrencyEnum.NGN,
              metadata: {
                label: ngnSubAccountForGbp.label,
                type: ngnSubAccountForGbp.type || '',
                address: ngnSubAccountForGbp.bank_address || '',
                bankCode: ngnSubAccountForGbp.bank_code || ''
              },
              type: 'sub_account'
            },
            session
          );

          // Create GBP Virtual Account
          console.log('Creating GBP Virtual Account');
          await FinancialAccountRepo.createFinancialAccount(
            {
              workspaceId: new ObjectId(account.workspaceId),
              balance: 0,
              accountNumber: 'accNumber' + crypto.randomUUID(),
              subAccountId: ngnSubAccountForGbpDoc._id,
              currency: CurrencyEnum.GBP,
              metadata: {},
              type: 'virtual_account'
            },
            session
          );

          await FinancialAccount.deleteOne({ _id: account._id }).session(session);
          // Note: USD account was updated in place, not deleted
        });
      } else {
        await session.withTransaction(async () => {
          // Save NGN Virtual Account

          await FinancialAccountRepo.createFinancialAccount(
            {
              workspaceId: new ObjectId(account.workspaceId),
              providerId: ngnVirtualAccount.id,
              balance: 0,
              accountName: ngnVirtualAccount.account_name || 'accName' + crypto.randomUUID(),
              accountNumber: ngnVirtualAccount.account_number || 'accNumber' + crypto.randomUUID(),
              bankName: ngnVirtualAccount.bank_name || 'bankName' + crypto.randomUUID(),
              currency: CurrencyEnum.NGN,
              metadata: {
                label: ngnVirtualAccount.label,
                type: ngnVirtualAccount.type || '',
                address: ngnVirtualAccount.bank_address || '',
                status: ngnVirtualAccount.status || ''
              },
              type: 'virtual_account'
            },
            session
          );

          // Save USD Virtual Account and its NGN Sub Account

          const ngnSubAccountForUsdDoc = await FinancialAccountRepo.createFinancialAccount(
            {
              workspaceId: new ObjectId(account.workspaceId),
              providerId: ngnSubAccountForUsd.id,
              balance: 0,
              accountName: ngnSubAccountForUsd.account_name || 'accName' + crypto.randomUUID(),
              accountNumber: ngnSubAccountForUsd.account_number || 'accNumber' + crypto.randomUUID(),
              bankName: ngnSubAccountForUsd.bank_name || 'bankName' + crypto.randomUUID(),
              currency: CurrencyEnum.NGN,
              metadata: {
                label: ngnSubAccountForUsd.label,
                type: ngnSubAccountForUsd.type || '',
                address: ngnSubAccountForUsd.bank_address || '',
                bankCode: ngnSubAccountForUsd.bank_code || ''
              },
              type: 'sub_account'
            },
            session
          );

          await FinancialAccountRepo.createFinancialAccount(
            {
              workspaceId: new ObjectId(account.workspaceId),
              providerId: usdVirtualAccount.id,
              balance: account.balance,
              subAccountId: ngnSubAccountForUsdDoc._id,
              accountName: usdVirtualAccount.account_name || 'accName' + crypto.randomUUID(),
              accountNumber: usdVirtualAccount.account_number || 'accNumber' + crypto.randomUUID(),
              bankName: usdVirtualAccount.bank_name || 'bankName' + crypto.randomUUID(),
              currency: CurrencyEnum.USD,
              metadata: {
                label: usdVirtualAccount.label,
                type: usdVirtualAccount.type || '',
                address: usdVirtualAccount.bank_address || '',
                bankCode: usdVirtualAccount.bank_code || '',
                bankAddress: usdVirtualAccount.bank_address || '',
                routingNumber: usdVirtualAccount.routing_number || ''
              },
              type: 'virtual_account'
            },
            session
          );

          // Save Euro Virtual Account and its NGN Sub Account

          const ngnSubAccountForEuroDoc = await FinancialAccountRepo.createFinancialAccount(
            {
              workspaceId: new ObjectId(account.workspaceId),
              providerId: ngnSubAccountForEuro.id,
              balance: 0,
              accountName: ngnSubAccountForEuro.account_name || 'accName' + crypto.randomUUID(),
              accountNumber: ngnSubAccountForEuro.account_number || 'accNumber' + crypto.randomUUID(),
              bankName: ngnSubAccountForEuro.bank_name || 'bankName' + crypto.randomUUID(),
              currency: CurrencyEnum.NGN,
              metadata: {
                label: ngnSubAccountForEuro.label,
                type: ngnSubAccountForEuro.type || '',
                address: ngnSubAccountForEuro.bank_address || '',
                bankCode: ngnSubAccountForEuro.bank_code || ''
              },
              type: 'sub_account'
            },
            session
          );

          await FinancialAccountRepo.createFinancialAccount(
            {
              workspaceId: new ObjectId(account.workspaceId),
              providerId: euroVirtualAccount.id,
              balance: 0,
              subAccountId: ngnSubAccountForEuroDoc._id,
              accountName: euroVirtualAccount.account_name || 'accName' + crypto.randomUUID(),
              accountNumber: euroVirtualAccount.account_number || 'accNumber' + crypto.randomUUID(),
              bankName: euroVirtualAccount.bank_name || 'bankName' + crypto.randomUUID(),
              currency: CurrencyEnum.EUR,
              metadata: {
                label: euroVirtualAccount.label,
                type: euroVirtualAccount.type || '',
                address: euroVirtualAccount.bank_address || '',
                bankCode: euroVirtualAccount.bank_code || '',
                bankAddress: euroVirtualAccount.bank_address || '',
                routingNumber: euroVirtualAccount.routing_number || ''
              },
              type: 'virtual_account'
            },
            session
          );

          // Save GBP Virtual Account and its NGN Sub Account

          const ngnSubAccountForGbpDoc = await FinancialAccountRepo.createFinancialAccount(
            {
              workspaceId: new ObjectId(account.workspaceId),
              providerId: ngnSubAccountForGbp.id,
              balance: 0,
              accountName: ngnSubAccountForGbp.account_name || 'accName' + crypto.randomUUID(),
              accountNumber: ngnSubAccountForGbp.account_number || 'accNumber' + crypto.randomUUID(),
              bankName: ngnSubAccountForGbp.bank_name || 'bankName' + crypto.randomUUID(),
              currency: CurrencyEnum.NGN,
              metadata: {
                label: ngnSubAccountForGbp.label,
                type: ngnSubAccountForGbp.type || '',
                address: ngnSubAccountForGbp.bank_address || '',
                bankCode: ngnSubAccountForGbp.bank_code || ''
              },
              type: 'sub_account'
            },
            session
          );

          // Create GBP Virtual Account
          console.log('Creating GBP Virtual Account');
          await FinancialAccountRepo.createFinancialAccount(
            {
              workspaceId: new ObjectId(account.workspaceId),
              balance: 0,
              accountNumber: 'accNumber' + crypto.randomUUID(),
              subAccountId: ngnSubAccountForGbpDoc._id,
              currency: CurrencyEnum.GBP,
              metadata: {},
              type: 'virtual_account'
            },
            session
          );

          // Delete original Stripe account INSIDE transaction (non-USD currencies)
          await FinancialAccount.deleteOne({ _id: account._id }).session(session);
        });
      }
    } catch (error) {
      logger.error('Error during transaction:', error);
      throw error;
    } finally {
      await session.endSession();
    }
    logger.info(`Successfully converted account for workspace ${account.workspaceId} to virtual accounts`);
  } catch (error) {
    logger.error(`Error processing account for workspace ${account.workspaceId}: ${(error as Error).message}`);
  }
};

const handler = async () => {
  await connectDB();

  try {
    let page = 1;
    let totalAccountsProcessed = 0;
    console.log('Starting conversion of Stripe accounts to virtual accounts...');
    let accounts = await fetchNextBatch(page);
    console.log(accounts);
    console.log(`Total financial accounts with Stripe customers: ${accounts.length}`);
    while (accounts.length > 0) {
      for (const account of accounts) {
        await processAccountConversion(account);
        totalAccountsProcessed++;
      }
      page++;
      accounts = await fetchNextBatch(page);
    }
    logger.info(`Completed processing. Total accounts converted: ${totalAccountsProcessed}`);
    process.exit(0);
  } catch (error) {
    logger.error(`Script failed: ${error}`);
  } finally {
    process.exit(1);
  }
};

handler();
