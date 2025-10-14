// import * as Sentry from '@sentry/node';
import logger from '../utils/logger';
import { Consumer } from './consumer';
import { AMQP_CLIENT, QUEUES } from '../utils/amqp-client';
import { sendMail } from '../integrations/resend';

// Lightweight validation (Zod preferred, but Joi kept per your stack)
import joi from 'joi';
const validatePayload = (payload: unknown) => {
  const schema = joi
    .object({
      emailTo: joi.alternatives().try(joi.string().email().required(), joi.array().items(joi.string().email()).min(1).required()),
      emailFrom: joi.string().email(),
      subject: joi.string().required(),
      templateId: joi.string().required(),
      dynamicTemplateData: joi.object().required()
    })
    .unknown(true);

  return schema.validateAsync(payload, { stripUnknown: true });
};

export const emailConsumer = async () => {
  const consumer = new Consumer(AMQP_CLIENT, QUEUES.Email, async (msg) => {
    const channel = consumer.getChannel();
    if (!msg) return;

    try {
      const content = JSON.parse(msg.content.toString());
      logger.info(`[Email Consumer] Processing: ${content.emailTo}`);

      const validData = await validatePayload(content);
      await sendMail(validData);

      channel.ack(msg);
    } catch (error: any) {
      // Sentry.captureException(error, { extra: { consumer: 'email' } });
      logger.error('[Email Consumer Error]', error);
      channel.nack(msg, false, false); // don't requeue failed emails
    }
  });

  await consumer.start();
};
