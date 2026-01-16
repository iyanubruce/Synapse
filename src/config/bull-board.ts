// import { createBullBoard } from '@bull-board/api';
// import { BullAdapter } from '@bull-board/api/bullAdapter';
// import { ExpressAdapter } from '@bull-board/express';
// import Queue from 'bull';
// import env from './env';
// import { emailQueue } from '../queues/email-queue';

// export const serverAdapter = new ExpressAdapter();
// serverAdapter.setBasePath('/admin/queues');

// const queues: Queue.Queue[] = [emailQueue];

// // Initialize Bull Board with the queues
// export const bullBoard = createBullBoard({
//   queues: queues.map((queue) => new BullAdapter(queue)),
//   serverAdapter: serverAdapter
// });

// export const addQueueToBullBoard = (queue: Queue.Queue) => {
//   bullBoard.addQueue(new BullAdapter(queue));
// };
