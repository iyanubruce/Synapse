import { Router } from 'express';
import { verifyApiKey } from '../../middlewares/verify-api-key';

const router = Router();

router.use(verifyApiKey());

router.get('/test', (req, res) => {
  res.json({
    success: true,
    message: 'API key verification successful',
    workspaceId: res.locals.workspaceId?.toString()
  });
});

export default router;
