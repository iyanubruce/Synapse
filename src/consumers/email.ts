// import * as Sentry from '@sentry/node';
import logger from '../utils/logger';
import { Consumer } from './consumer';
import { AMQP_CLIENT, QUEUES } from '../utils/amqp-client';
import { sendMail } from '../interfaces/resend';
import { z } from 'zod';

const validatePayload = (payload: unknown) => {
  const schema = z.object({
    emailTo: z.email(),
    emailFrom: z.email().optional(),
    subject: z.string(),
    templateId: z.string(),
    dynamicTemplateData: z
      .object({
        heading: z.string(),
        first_name: z.string(),
        text: z.string(),
        resetLink: z.string().url()
      })
      .catchall(z.any())
  });

  return schema.parseAsync(payload);
};

export const emailConsumer = async () => {
  const consumer = new Consumer(AMQP_CLIENT, QUEUES.Emails, async (msg) => {
    const channel = consumer.getChannel();
    if (!msg) {
      logger.info('no message found');
      return;
    }

    try {
      logger.info('[Email Consumer] Message received');
      const content = JSON.parse(msg.content.toString());
      logger.info(`[Email Consumer] Processing: ${content.emailTo}`);

      const validData = await validatePayload(content.data);
      await sendMail(validData);

      channel.ack(msg);
    } catch (error: any) {
      logger.error('[Email Consumer Error]', error);
      channel.nack(msg, false, true); // don't requeue failed emails
    }
  });

  await consumer.start();
};
