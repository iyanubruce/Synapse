// routes/webhookRoutes.ts
import { Router } from 'express';
import * as WebhookController from '../controllers/webhookController';

const router = Router();

// Endpoint for Graph webhooks
router.post('/graph', WebhookController.handleGraphWebhook);

// Add endpoints for other providers as needed
// router.post('/hifi', WebhookController.handleHifiWebhook);
// router.post('/brail', WebhookController.handleBrailWebhook);
export default router;
