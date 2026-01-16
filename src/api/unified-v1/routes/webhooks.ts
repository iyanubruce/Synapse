// routes/webhookRoutes.ts
import { Router } from 'express';
import express from 'express';
import * as WebhookController from '../controllers/webhookController';

const router = Router();

router.post('/graph', express.json(), WebhookController.handleGraphWebhook);
router.post('/brails', express.json(), WebhookController.handleBrailWebhook);
router.post('/hifi-bridge', WebhookController.handleHifiBridgeWebhook);

export default router;
