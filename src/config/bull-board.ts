import { createBullBoard } from '@bull-board/api';
import { BullAdapter } from '@bull-board/api/bullAdapter';
import { ExpressAdapter } from '@bull-board/express';
import Queue from 'bull';
import env from './env';
import { emailQueue } from '../queues/email-queue';
// Initialize the Express adapter for Bull Board
export const serverAdapter = new ExpressAdapter();
serverAdapter.setBasePath('/admin/queues');

// Create Bull queues (add your queues here)
// Example: export const emailQueue = new Queue('email', env.redis);

// You can add more queues as needed
const queues: Queue.Queue[] = [emailQueue];

// Initialize Bull Board with the queues
export const bullBoard = createBullBoard({
  queues: queues.map((queue) => new BullAdapter(queue)),
  serverAdapter: serverAdapter
});

// Helper function to add a queue to Bull Board dynamically
export const addQueueToBullBoard = (queue: Queue.Queue) => {
  bullBoard.addQueue(new BullAdapter(queue));
};
