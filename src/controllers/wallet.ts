import stripeService from '../helpers/stripe';
import logger from '../utils/logger';
import * as financialAccountRepo from '../database/repositories/financial-account';
import { Types } from 'mongoose';
import { findUserByWorkspaceId, updateUser } from '../database/repositories/user';
import { ResourceNotFoundError } from '../errors';
import { StripePaymentIntentType } from '../constants/stripe';

export const initiateFundingPayment = async (data: any, workspaceId: Types.ObjectId) => {
  const user = await findUserByWorkspaceId(workspaceId);
  if (!user) {
    throw new ResourceNotFoundError('User not found for the specified workspace');
  }
  if (!user.stripeCustomerId) {
    stripeService
      .createCustomer({
        email: user.email,
        name: `${user.firstName} ${user.lastName}`,
        metadata: {
          userId: user._id.toString(),
          workspaceId: user.workspaceId.toString()
        }
      })
      .then(async (customer) => {
        if (customer) {
          await updateUser(user._id.toString(), { stripeCustomerId: customer.id });
          logger.info(`Created Stripe customer for user ${user._id} with customer ID ${customer.id}`);
        }
      })
      .catch((error) => {
        logger.error(`Failed to create Stripe customer for user ${user._id}: ${error.message}`);
      });
  }
  logger.info('STRIPE CUSTOMER ID', { customerId: user.stripeCustomerId });
  let account = await financialAccountRepo.getFinancialAccountByWorkspaceId(workspaceId);
  if (!account) {
    account = await financialAccountRepo.createFinancialAccount({
      workspaceId: workspaceId,
      currency: 'USD',
      stripeCustomerId: user.stripeCustomerId!, // Will need to be set when creating the Stripe customer
      balance: 0
    });
    logger.info('Created new financial account for workspace', { workspaceId });
  }
  if (!account.stripeCustomerId) {
    account.stripeCustomerId = user.stripeCustomerId!;
    await account.save();
    logger.info('Updated financial account with Stripe customer ID', {
      workspaceId,
      customerId: user.stripeCustomerId
    });
  }
  console.log('account', account);
  console.log('customer id', account?.stripeCustomerId, user.stripeCustomerId, user);
  const paymentIntent = await stripeService.createPaymentIntent({
    amount: Math.round(data.amount * 100),
    customerId: account?.stripeCustomerId!,
    description: 'Account funding payment',
    metadata: {
      type: StripePaymentIntentType.WalletDeposit,
      workspaceId: workspaceId.toString()
    }
  });

  logger.info('Created payment intent for account funding', {
    paymentIntentId: JSON.stringify(paymentIntent.id),
    workspaceId: workspaceId.toString()
  });

  console.log('paymentIntent', paymentIntent);

  return {
    id: paymentIntent.id,
    clientSecret: paymentIntent.client_secret,
    currency: paymentIntent.currency,
    status: paymentIntent.status
  };
};

export const getPaymentIntent = async (paymentIntentId: string) => {
  const result = await stripeService.getPaymentIntent(paymentIntentId);
  return {
    id: result.id,
    amount: result.amount,
    currency: result.currency,
    status: result.status
  };
};

export const getPaymentRequests = async (workspaceId: Types.ObjectId, limit: number, lastCharge: string) => {
  const user = await findUserByWorkspaceId(workspaceId);
  if (!user) {
    throw new ResourceNotFoundError('User not found for the specified workspace');
  }
  const customerId = user.stripeCustomerId;
  if (!customerId) {
    throw new ResourceNotFoundError('Stripe customer ID not found for the user');
  }
  console.log(limit);
  const paymentRequests = lastCharge
    ? await stripeService.getCustomerPaymentIntentsPaginated(customerId, limit, lastCharge)
    : await stripeService.getCustomerPaymentIntentsPaginated(customerId, limit);
  return paymentRequests.data.map((intent) => ({
    id: intent.id,
    amount: intent.amount,
    currency: intent.currency,
    status: intent.status,
    createdAt: new Date(intent.created * 1000).toLocaleString()
  }));
};
