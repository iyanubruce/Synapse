import amqplib from 'amqplib';
// import * as Sentry from '@sentry/node';
import * as urlModule from 'url';
import logger from '../utils/logger';
import env from '../config/env';

// Sentry.init({
//   dsn: env.application.sentryDsn,
//   tracesSampleRate: 1.0,
//   profilesSampleRate: 1.0
// });

export class Consumer {
  private url: string;

  private conn!: amqplib.Connection;

  private channel!: amqplib.Channel;

  private queue: string;

  private onMessage: (msg: amqplib.ConsumeMessage | null) => any;

  constructor(url: string, queue: string, onMessage: (msg: amqplib.ConsumeMessage | null) => any) {
    this.url = url;
    this.queue = queue;
    this.onMessage = onMessage;
  }

  public getChannel(): amqplib.Channel {
    return this.channel;
  }

  public async start(): Promise<amqplib.Replies.Consume> {
    const { channel, conn } = await this.createConnection();
    this.channel = channel;
    this.conn = conn;
    await channel.assertQueue(this.queue);
    logger.info(`Consumer listening on queue ${this.queue}`);
    const consumer = await channel.consume(this.queue, (msg) => {
      this.onMessage(msg);
    });
    return consumer;
  }

  public async close(): Promise<void> {
    if (!this.channel || !this.conn) {
      throw new Error('No connection');
    }
    await this.channel.close();
    await this.conn.close();
  }

  private async createConnection(): Promise<{
    conn: amqplib.Connection;
    channel: amqplib.Channel;
  }> {
    const { hostname } = urlModule.parse(this.url);
    const conn = await amqplib.connect(this.url, { servername: hostname });
    logger.info(`AMQP connected successfully on ${hostname}`);
    const channel = await conn.createChannel();
    channel.prefetch(1);
    return { conn, channel };
  }
}
