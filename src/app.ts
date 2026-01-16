import express, { Application, NextFunction, Request, Response } from 'express';
import morgan from 'morgan';
import helmet from 'helmet';
import cors from 'cors';
import compression from 'compression';
import Redis from 'ioredis';
import customErrorMiddleware from './api/middlewares/custom-error-middleware';
import v1Router from './api/v1/routes';
import { init as initializeRedis } from './utils/redis';
import env from './config/env';
import unifiedV1Router from './api/unified-v1/routes';
import unifiedWebhooksRouter from './api/unified-v1/routes/webhooks';
import adminRouter from './api/admin-routes';
import { handleStripeWebhook } from './controllers/stripe-webhook-controller';
import unifiedSandboxWebhooksRouter from './api/unified-v1/routes/webhooksSandbox';
// import { serverAdapter } from './config/bull-board';
initializeRedis(new Redis(env.redis));
const app: Application = express();

const noCache = (req: Request, res: Response, next: NextFunction) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
  res.removeHeader('ETag');
  next();
};
app.use(noCache);

// Middleware
app.use(helmet());

app.use(cors());
app.use(compression());

// Stripe webhook needs raw body for signature verification
app.use('/api/v1/stripe/webhooks/stripe', express.raw({ type: 'application/json' }));

// Unified webhook handler

app.post('/api/v1/stripe/webhooks/stripe', handleStripeWebhook);

app.use('/api/unified/v1/webhooks', unifiedWebhooksRouter);
app.use('/api/unified/v1/webhooks/sandbox', unifiedSandboxWebhooksRouter);
app.use(express.json());
app.use(morgan('dev'));

// Health check endpoint
app.get('/health', (_req: Request, res: Response) => {
  res.status(200).json({ status: 'ok' });
});

app.get('/outbound-ip', async (req, res) => {
  const response = await fetch('https://api.ipify.org?format=json');
  const data = await response.json();
  res.json(data);
});

// Bull Board UI - Protected route with authentication
// const bullBoardAuth = (req: Request, res: Response, next: NextFunction) => {
//   const authHeader = req.headers.authorization;

//   if (!authHeader || !authHeader.startsWith('Bearer ')) {
//     return res.status(401).json({ error: 'Unauthorized' });
//   }

//   const token = authHeader.substring(7);

//   if (token !== env.queue.adminToken) {
//     return res.status(403).json({ error: 'Forbidden' });
//   }

//   next();
// };

// app.use('/admin/queues', bullBoardAuth, serverAdapter.getRouter());

// API routes
app.use('/api/v1', v1Router);
app.use('/admin-routes', adminRouter);
app.use('/api/unified/v1', unifiedV1Router);

// Error handler
app.use(customErrorMiddleware);

// 404 handler
app.use((_req: Request, res: Response) => {
  res.status(404).json({ error: 'Not Found', data: null, path: _req.url });
});

export default app;
