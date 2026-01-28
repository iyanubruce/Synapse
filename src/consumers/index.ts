import logger from '../utils/logger';
import { emailConsumer } from './email';
import { createVirtualAccountsConsumer } from './create-virtual-accounts';
import { createVirtualAccountConsumer } from './create-virtual-account';
import env from '../config/env';
import { initialize as initializeCron } from '../cron';

export const startConsumers = async () => {
  logger.info('Starting consumers');
  try {
    await emailConsumer();
    await createVirtualAccountsConsumer();
    await createVirtualAccountConsumer();
    logger.info('All consumers started successfully.');
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    logger.error('Error starting consumers => ', errorMessage);
  }
};

if (env.application.nodeEnv === 'production' || env.application.nodeEnv === 'development') {
  logger.info('🚀 Initializing Cron Jobs...');

  initializeCron();
}
