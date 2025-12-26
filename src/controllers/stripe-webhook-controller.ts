import stripe from '../config/stripe';
import env from '../config/env';
import { Request, Response } from 'express';
import Stripe from 'stripe';
import logger from '../utils/logger';
import { handleWebhookEvent } from '../helpers/stripe-webhook';

export const handleStripeWebhook = async (req: Request, res: Response) => {
  const sig = req.headers['stripe-signature'] as string;

  const endpointSecret = env.application.isProd
    ? env.integrations.stripe.webhookSecret
    : env.integrations.stripe.sandBoxWebhookSecret;

  let event: Stripe.Event;
  console.log('Received Stripe webhook');

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, endpointSecret);
  } catch (err) {
    logger.error('Webhook signature verification failed.', err);
    return res.status(400).send('Webhook Error');
  }

  try {
    await handleWebhookEvent(event);
    res.json({ received: true });
  } catch (err) {
    logger.error('Webhook handler failed.', err);
    res.status(500).send('Internal Server Error');
  }
};
