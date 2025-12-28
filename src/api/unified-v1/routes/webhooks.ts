// routes/webhookRoutes.ts
import { Router } from 'express';
import * as WebhookController from '../controllers/webhookController';

const router = Router();

router.post('/graph', WebhookController.handleGraphWebhook);
router.post('/brail', WebhookController.handleBrailWebhook);

export default router;
