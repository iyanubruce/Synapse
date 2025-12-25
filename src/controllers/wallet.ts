import stripeService from '../helpers/stripe';
import logger from '../utils/logger';
import * as financialAccountRepo from '../database/repositories/financial-account';
import { Types } from 'mongoose';
import { findUserByWorkspaceId } from '../database/repositories/user';
import { ResourceNotFoundError } from '../errors';

export const initiateFundingPayment = async (data: any, workspaceId: Types.ObjectId) => {
  const user = await findUserByWorkspaceId(workspaceId);
  if (!user) {
    throw new ResourceNotFoundError('User not found for the specified workspace');
  }
  if (!user.stripeCustomerId) {
    throw new ResourceNotFoundError('Stripe customer ID not found for the user');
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
  console.log('account', account);
  console.log('customer id', account?.stripeCustomerId, user.stripeCustomerId, user);
  const paymentIntent = await stripeService.createPaymentIntent({
    amount: data.amount,
    customerId: account?.stripeCustomerId!,
    description: 'Account funding payment',
    metadata: {
      fundingPurpose: 'account_credit',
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
