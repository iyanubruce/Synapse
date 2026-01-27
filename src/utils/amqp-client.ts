import amqplib, { Connection } from 'amqplib';
import urlModule from 'url';
import logger from './logger';
import config from '../config/env';

export const AMQP_CLIENT = config.application.rabbitMqUrl;

export enum QUEUES {
  Slack = 'slack',
  Email = 'email',
  Emails = 'emails',
  CreateVirtualAccounts = 'create_virtual_accounts',
  CreateVirtualAccount = 'create_virtual_account'
}

export enum NotificationConsumerType {
  Slack = 'slack',
  Email = 'email'
}

const conn: { [key: string]: Connection } = {};

const channel: { [key: string]: amqplib.Channel } = {};

const connectAMQP = async (amqpClient: string): Promise<void> => {
  const { hostname } = urlModule.parse(amqpClient);
  const connection = await amqplib.connect(amqpClient, { servername: hostname });
  conn[amqpClient] = connection;
  channel[amqpClient] = await conn[amqpClient].createChannel();
};

export const publishMessage = async (
  queue: QUEUES,
  message: string | { [key: string]: any },
  amqpClient = AMQP_CLIENT
): Promise<void> => {
  try {
    if (!conn[amqpClient]) {
      await connectAMQP(amqpClient);
    }
    const messageToSend = typeof message === 'object' ? JSON.stringify(message) : message;
    channel[amqpClient].assertQueue(queue, { durable: true });
    channel[amqpClient].sendToQueue(queue, Buffer.from(messageToSend), { persistent: true });
    logger.info(` [x] Sent ${messageToSend} to ${queue}`);
  } catch (error) {
    logger.error(JSON.stringify(error));
  }
};
