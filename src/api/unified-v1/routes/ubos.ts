import { Router } from 'express';
import { verifyApiKey } from '../../middlewares/verify-api-key';
import * as ubosHandler from '../request-handlers/ubos';

const router = Router();

router.use(verifyApiKey());

// UBO routes
router.get('/entity/:entityId', ubosHandler.listUbo);
router.get('/:uboId', ubosHandler.fetchUbo);
router.post('/entity/:entityId', ubosHandler.createUbo);
router.patch('/:uboId', ubosHandler.updateUbo);
router.delete('/:uboId', ubosHandler.deleteUbo);

export default router;
