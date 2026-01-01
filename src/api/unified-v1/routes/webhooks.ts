// routes/webhookRoutes.ts
import { Router } from 'express';
import * as WebhookController from '../controllers/webhookController';

const router = Router();

router.post('/graph', WebhookController.handleGraphWebhook);
router.post('/brails', WebhookController.handleBrailWebhook);
router.post('/hifi-bridge', WebhookController.handleHifiBridgeWebhook);

export default router;
