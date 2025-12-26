import Stripe from 'stripe';
import logger from '../utils/logger';
import * as financialAccountRepo from '../database/repositories/financial-account';
import * as transactionRepo from '../database/repositories/transaction';
import { StripePaymentIntentType } from '../constants/stripe';

interface WebhookHandler {
  (event: Stripe.Event): Promise<void>;
}

// Map of event types to their handlers - ONLY relevant events remain
const eventHandlers: Record<string, WebhookHandler> = {
  'payment_intent.succeeded': handlePaymentIntentSucceeded,
  'payment_intent.payment_failed': handlePaymentIntentFailed,
  'customer.created': handleCustomerCreated,
  'customer.deleted': handleCustomerDeleted
  // Other events (subscriptions, charges, refunds) are managed internally/via Graph/Brails
};

/**
 * Main handler function to route incoming webhooks
 */
export async function handleWebhookEvent(event: Stripe.Event): Promise<void> {
  const handler = eventHandlers[event.type];
  if (handler) {
    await handler(event);
  } else {
    logger.info(`No handler found for event type: ${event.type}`);
  }
}

/**
 * Handle payment intent succeeded event
 * Automatically fund the customer's financial account (MongoDB Ledger)
 */
async function handlePaymentIntentSucceeded(event: Stripe.Event): Promise<void> {
  const paymentIntent = event.data.object as Stripe.PaymentIntent;
  logger.info(`Payment intent succeeded: ${paymentIntent.id}`);

  try {
    console.log(paymentIntent.customer, paymentIntent.metadata?.type);
    if (paymentIntent.customer && paymentIntent.metadata?.type === StripePaymentIntentType.WalletDeposit) {
      console.log('Processing wallet deposit for payment intent:', paymentIntent.id);
      const customerId = paymentIntent.customer as string;
      const amountInDollars = paymentIntent.amount / 100;

      let account = await financialAccountRepo.getFinancialAccountByStripeCustomerId(customerId);
      console.log('Fetched account for customer:', account);
      if (!account) {
        // Handle scenario where the account doesn't exist internally yet (unlikely with good flow)
        logger.error(`Financial account not found for customer ${customerId}. Cannot fund wallet.`);
        return;
      }

      // Use an atomic update to safely add funds to the balance
      account = (await financialAccountRepo.updateBalance(account.workspaceId, amountInDollars)) || account;
      console.log('Updated account balance:', account.balance);
      // Create internal transaction record for auditing
      await transactionRepo.createTransaction({
        workspaceId: account.workspaceId,
        financialAccountId: account._id,
        type: 'credit',
        amount: amountInDollars,
        // The balance after should be handled by the repo function atomically
        balanceAfter: account.balance,
        operationType: 'other', // Specific type for funding via Stripe
        description: paymentIntent.description || 'Wallet funding via card',
        stripePaymentIntentId: paymentIntent.id,
        status: 'completed',
        metadata: {}
      });

      logger.info('Financial account funded from payment', {
        customerId,
        amount: amountInDollars,
        accountId: account._id
      });
    }
  } catch (error) {
    logger.error('Failed to process payment success webhook', {
      paymentIntentId: paymentIntent.id,
      error
    });
    throw error;
  }
}

/**
 * Handle payment intent failed event
 * Notify internal systems/users that a deposit failed.
 */
async function handlePaymentIntentFailed(event: Stripe.Event): Promise<void> {
  const paymentIntent = event.data.object as Stripe.PaymentIntent;
  logger.error('Payment intent failed', {
    paymentIntentId: paymentIntent.id,
    errorMessage: paymentIntent.last_payment_error?.message
  });

  // Business Logic: Notify customer via email/push that their wallet top-up failed
}

/**
 * Handle customer created event
 * Useful for linking the Stripe Customer ID back to your internal User ID if needed.
 */
async function handleCustomerCreated(event: Stripe.Event): Promise<void> {
  const customer = event.data.object as Stripe.Customer;
  logger.info('Stripe customer created', {
    customerId: customer.id,
    email: customer.email
  });

  // e.g., Call your user repository to save customer.id to the User's MongoDB document
  // await UserRepo.updateUserByEmail(customer.email, { stripeCustomerId: customer.id });
}

/**
 * Handle customer deleted event
 */
async function handleCustomerDeleted(event: Stripe.Event): Promise<void> {
  const customer = event.data.object as Stripe.Customer;
  logger.info('Stripe customer deleted', { customerId: customer.id });

  // e.g., Mark internal user record as inactive or delete associated financial account
}
