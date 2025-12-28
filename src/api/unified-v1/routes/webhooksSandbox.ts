import { Router } from 'express';
import * as SandboxWebhookController from '../controllers/webhookControllerSandbox';

const router = Router();

router.post('/graph', SandboxWebhookController.handleGraphWebhook);
router.post('/brail', SandboxWebhookController.handleBrailWebhook);
export default router;
