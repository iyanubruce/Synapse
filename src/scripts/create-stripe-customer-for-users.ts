import dotenv from 'dotenv';
import logger from '../utils/logger';
import { findAndCountUsers, updateUser } from '../database/repositories/user';
import {
  createFinancialAccount,
  getFinancialAccountByWorkspaceId,
  updateFinancialAccount
} from '../database/repositories/financial-account';
import stripeService from '../helpers/stripe';
import { UserAttributes } from '../database/models/user';
import connectDB from '../config/database';

dotenv.config();
const BATCH_SIZE = 50;

if (process.argv.includes('--help')) {
  logger.info(`
        Use example query format to create Stripe customers for users without one:
        "npx ts-node src/scripts/create-stripe-customer-for-users.ts"
        e.g., npx ts-node src/scripts/create-stripe-customer-for-users.ts
    `);
  process.exit();
}

const fetchNextBatch = async (page: number): Promise<UserAttributes[]> => {
  const skip = (page - 1) * BATCH_SIZE;
  console.log(`Fetching users without Stripe customers (Page ${page})...`);
  const { users } = await findAndCountUsers({
    limit: BATCH_SIZE,
    skip
  });
  console.log(`Fetched ${users.length} users without Stripe customers (Page ${page})`);
  return users;
};

const processUserStripeUpdate = async (user: UserAttributes) => {
  try {
    const customer = await stripeService.createCustomer({
      email: user.email,
      name: `${user.firstName} ${user.lastName}`,
      metadata: {
        userId: user._id.toString(),
        workspaceId: user.workspaceId.toString()
      }
    });
    if (customer) {
      await updateUser(user._id.toString(), { stripeCustomerId: customer.id });
      const account = await getFinancialAccountByWorkspaceId(user.workspaceId);
      if (!account) {
        await createFinancialAccount({
          workspaceId: user.workspaceId,
          currency: 'USD',
          stripeCustomerId: customer.id,
          balance: 0
        });
        logger.info(`Created financial account for workspace ${user.workspaceId} with Stripe customer ID ${customer.id}`);
      } else if (!account.stripeCustomerId || account.stripeCustomerId !== customer.id) {
        const updatedAccount = await updateFinancialAccount(account!._id, { stripeCustomerId: customer.id });
        if (!updatedAccount?.stripeCustomerId || updatedAccount.stripeCustomerId !== customer.id) {
          logger.error(`Failed to Update financial  for workspace ${user.workspaceId} with Stripe customer ID ${customer.id}`);
        }
      }
      logger.info(`Created Stripe customer for user ${user._id} with customer ID ${customer.id}`);
    } else {
      logger.error(`Failed to create Stripe customer for user ${user._id}`);
    }
  } catch (error) {
    logger.error(`Error processing user ${user._id}: ${(error as Error).message}`);
  }
};

const handler = async () => {
  await connectDB();

  try {
    let page = 1;
    let totalUsersProcessed = 0;
    console.log('Starting Stripe customer creation for users without one...');
    let users = await fetchNextBatch(page);
    console.log(`Total users without Stripe customers: ${users.length}`);
    while (users.length > 0) {
      for (const user of users) {
        await processUserStripeUpdate(user);
        totalUsersProcessed++;
      }
      page++;
      users = await fetchNextBatch(page);
    }
    logger.info(`Completed processing. Total users updated: ${totalUsersProcessed}`);
    process.exit(0);
  } catch (error) {
    logger.error(`Script failed: ${error}`);
  } finally {
    process.exit(1);
  }
};

handler();
