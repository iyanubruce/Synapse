import Redis from 'ioredis';
import logger from '../utils/logger';
// import * as Sentry from '@sentry/node';
import { emailConsumer } from './email';
// import { auditLogConsumer } from './audit-log';
import env from '../config/env';
// import { initialize as initializeCron } from '../cron';
import { init as initializeRedis } from '../utils/redis';

initializeRedis(new Redis(env.redis));

const startConsumers = async () => {
  logger.info('Starting consumers');

  try {
    await emailConsumer();

    logger.info('All consumers started successfully.');
  } catch (error) {
    // Sentry.captureException(`Error starting consumers => ${JSON.stringify(error)}`);
    logger.error('Error starting consumers => ', error);
  }
};

// if (env.application.nodeEnv === 'production') {
//   logger.info('🚀 Initializing Cron Jobs...');
//   initializeCron();
// }

// startConsumers();
