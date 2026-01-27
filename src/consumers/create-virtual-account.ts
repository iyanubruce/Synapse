import logger from '../utils/logger';
import { Consumer } from './consumer';
import { AMQP_CLIENT, QUEUES } from '../utils/amqp-client';
import { z } from 'zod';
import { createVirtualAccountForWorkspace } from '../helpers/create-virtual-accounts';
import { CurrencyEnum } from 'src/database/models/financial-account';
import Types from 'mongodb';

const validatePayload = (payload: unknown) => {
  const schema = z.object({
    workspaceId: z.string(),
    businessName: z.string(),
    currency: z.enum(['NGN', 'USD', 'GBP', 'EUR'])
  });

  return schema.parseAsync(payload);
};

export const createVirtualAccountsConsumer = async () => {
  const consumer = new Consumer(AMQP_CLIENT, QUEUES.CreateVirtualAccounts, async (msg) => {
    const channel = consumer.getChannel();
    if (!msg) {
      logger.info('no message found');
      return;
    }

    try {
      logger.info('[Create Virtual Accounts Consumer] Message received');
      const content = JSON.parse(msg.content.toString());
      logger.info(`[Create Virtual Accounts Consumer] Processing for workspace: ${content.workspaceId}`);

      const validData = await validatePayload(content.data);

      await createVirtualAccountForWorkspace(validData.workspaceId, validData.businessName, validData.currency as CurrencyEnum);

      channel.ack(msg);
    } catch (error: any) {
      logger.error('[Create Virtual Accounts Consumer Error]', error);
      channel.nack(msg, false, true);
    }
  });

  await consumer.start();
};
