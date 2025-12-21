import { Router } from 'express';
import { verifyApiKey } from '../../middlewares/verify-api-key';
import { validateRequest } from '../../middlewares/validate-zod';
import * as swapsHandler from '../request-handlers/swaps';
import * as swapsValidation from '../validations/swaps';

const router = Router();

router.use(verifyApiKey());

// Bridging Requests
router.get('/bridging', swapsHandler.listBridgingRequests);
router.get('/bridging/:bridgingRequestId', swapsHandler.retrieveBridgingRequest);
router.post('/bridging', swapsHandler.createBridgingRequest);
router.post('/bridging/:bridgingRequestId/accept', swapsHandler.acceptBridgingRequest);

// Swaps
router.get('/', swapsHandler.listSwaps);
router.get('/:swapId', swapsHandler.retrieveSwap);
router.post('/', swapsHandler.createSwap);
router.post('/:swapId/accept', swapsHandler.acceptSwap);
router.post('/initialize', swapsHandler.initializeSwap);
router.post('/finalize', swapsHandler.finalizeSwap);
export default router;
