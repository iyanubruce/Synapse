import Redis from 'ioredis';
import logger from '../utils/logger';
// import * as Sentry from '@sentry/node';
import { emailConsumer } from './email';
// import { auditLogConsumer } from './audit-log';
import env from '../config/env';
import { initialize as initializeCron } from '../cron';
import { init as initializeRedis } from '../utils/redis';

initializeRedis(new Redis(env.redis));

export const startConsumers = async () => {
  logger.info('Starting consumers');

  try {
    await emailConsumer();

    logger.info('All consumers started successfully.');
  } catch (error) {
    // Sentry.captureException(`Error starting consumers => ${JSON.stringify(error)}`);
    const errorMessage = error instanceof Error ? error.message : String(error);
    logger.error('Error starting consumers => ', errorMessage);
  }
};

if (env.application.nodeEnv === 'production' || env.application.nodeEnv === 'development') {
  logger.info('🚀 Initializing Cron Jobs...');
  initializeCron();
}
