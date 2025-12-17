import Stripe from 'stripe';
import env from './env';

// Determine which Stripe secret key to use based on environment
const getStripeSecretKey = (): string => {
  if (env.application.isProd) {
    return env.integrations.stripe.secretKey;
  } else {
    return env.integrations.stripe.sandboxSecretKey;
  }
};

// Initialize Stripe with the appropriate secret key
const stripeSecretKey = getStripeSecretKey();

if (!stripeSecretKey) {
  throw new Error(
    `Stripe secret key is not configured. Please set ${env.application.isProd ? 'STRIPE_SECRET_KEY' : 'STRIPE_SANDBOX_SECRET_KEY'} in your environment variables.`
  );
}

const stripeClient = new Stripe(stripeSecretKey);

export default stripeClient;
