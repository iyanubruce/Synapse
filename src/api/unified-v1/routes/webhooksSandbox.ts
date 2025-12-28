import { Router } from 'express';
import * as SandboxWebhookController from '../controllers/webhookControllerSandbox';

const router = Router();

router.post('/graph', SandboxWebhookController.handleGraphWebhook);
router.post('/brails', SandboxWebhookController.handleBrailWebhook);
router.post('/hifi-bridge', SandboxWebhookController.handleHifiBridgeWebhook);
export default router;
