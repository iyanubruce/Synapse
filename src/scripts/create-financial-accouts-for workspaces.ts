import dotenv from 'dotenv';
import logger from '../utils/logger';
import { findAndCountUsers, updateUser } from '../database/repositories/user';
import stripeService from '../helpers/stripe';
import { UserAttributes } from '../database/models/user';
import connectDB from '../config/database';

connectDB();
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
