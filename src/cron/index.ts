import cron from 'node-cron';
import logger from '../utils/logger';
import config from '../config/env';
import { ProcessExchangeRateUpdate } from './tasks/update-exchange-rates';

export const initialize = (): void => {
  cron.schedule(config.cron.updateExchangeRate, async () => {
    await ProcessExchangeRateUpdate();
  });

  logger.info('[Cron] => Exchange rate update scheduled');
};

logger.info(`[Cron Started at ${new Date()}]`);
