import { Router } from 'express';
import { verifyApiKey } from '../../middlewares/verify-api-key';
import { validateRequest } from '../../middlewares/validate-zod';
import * as ubosHandler from '../request-handlers/ubos';
import * as ubosValidation from '../validations/ubos';

const router = Router();

router.use(verifyApiKey());

// UBO routes
router.get('/entity/:entityId', validateRequest(ubosValidation.listUboSchema), ubosHandler.listUbo);
router.get('/:uboId', validateRequest(ubosValidation.fetchUboSchema), ubosHandler.fetchUbo);
router.post('/entity/:entityId', validateRequest(ubosValidation.createUboSchema), ubosHandler.createUbo);
router.patch('/:uboId', validateRequest(ubosValidation.updateUboSchema), ubosHandler.updateUbo);
router.delete('/:uboId', validateRequest(ubosValidation.deleteUboSchema), ubosHandler.deleteUbo);

export default router;
