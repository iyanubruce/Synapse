import Stripe from 'stripe';
import stripeClient from '../config/stripe';
import logger from '../utils/logger';

interface CreatePaymentIntentParams {
  amount: number;
  currency?: string;
  customerId: string;
  description: string;
  metadata?: Record<string, string>;
}

interface CreateCustomerParams {
  email: string;
  name?: string;
  metadata?: Record<string, string>;
}

class StripeService {
  private client: Stripe;

  constructor() {
    this.client = stripeClient;
  }

  /**
   * 1. Create a Customer
   * Used when a user signs up so you have a Stripe reference for them.
   */
  async createCustomer(params: CreateCustomerParams): Promise<Stripe.Customer> {
    try {
      logger.info('Creating Stripe customer for wallet', { email: params.email });
      const customer = await this.client.customers.create({
        email: params.email,
        name: params.name,
        metadata: params.metadata
      });
      return customer;
    } catch (error) {
      logger.error('Failed to create Stripe customer', { error });
      throw error;
    }
  }

  /**
   * 2. Create a Payment Intent (Funding the Wallet)
   * Call this when a user wants to "Deposit" money into your platform.
   */
  async createPaymentIntent(params: CreatePaymentIntentParams): Promise<Stripe.PaymentIntent> {
    try {
      logger.info('Creating deposit intent', { customerId: params.customerId, amount: params.amount });
      const paymentIntent = await this.client.paymentIntents.create({
        amount: Math.round(params.amount * 100), // Stripe uses cents
        currency: params.currency || 'usd',
        customer: params.customerId,
        description: params.description,
        metadata: {
          ...params.metadata,
          type: 'wallet_deposit' // Useful for your webhook logic
        },
        setup_future_usage: 'off_session' // Allows charging the card again later if needed
      });
      return paymentIntent;
    } catch (error) {
      logger.error(`Failed to create deposit intent ${error}`);
      throw error;
    }
  }
  async getCustomerPaymentIntentsPaginated(
    customerId: string,
    limit: number = 10,
    startingAfter?: string
  ): Promise<Stripe.ApiList<Stripe.PaymentIntent>> {
    try {
      const params: Stripe.PaymentIntentListParams = {
        customer: customerId,
        limit: limit
      };

      if (startingAfter) {
        params.starting_after = startingAfter;
      }

      return await this.client.paymentIntents.list(params);
    } catch (error) {
      logger.error('Failed to fetch paginated intents', { error });
      throw error;
    }
  }

  /**
   * 3. Verify Webhook
   * Essential to listen for 'payment_intent.succeeded' to update your MongoDB balance.
   */
  verifyWebhookSignature(body: string | Buffer, signature: string, webhookSecret: string): Stripe.Event {
    try {
      return this.client.webhooks.constructEvent(body, signature, webhookSecret);
    } catch (error) {
      logger.error('Webhook verification failed', { error });
      throw error;
    }
  }

  /**
   * 4. Retrieve Payment Intent
   * Used to check the status of a deposit manually if needed.
   */
  async getPaymentIntent(id: string): Promise<Stripe.PaymentIntent> {
    return await this.client.paymentIntents.retrieve(id);
  }
}

export default new StripeService();
