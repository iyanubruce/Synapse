import Queue from 'bull';
import { sendMail, EmailOptions } from '../integrations/resend';
import logger from '../utils/logger';
import config from '../config/env';

export const emailQueue = new Queue('email', {
  redis: {
    host: config.redis.host,
    port: config.redis.port,
    password: config.redis.password
  }
});

emailQueue.process(async (job: Queue.Job<EmailOptions>) => {
  const { emailTo, emailFrom, subject, templateId, dynamicTemplateData } = job.data;
  await sendMail({ emailTo, emailFrom, subject, templateId, dynamicTemplateData });
});

emailQueue.on('failed', (job, err) => {
  logger.error('Notification job failed:', { jobId: job.id, error: err });
});
