import { Router } from 'express';
import { verifyApiKey } from '../../middlewares/verify-api-key';
import { validateRequest } from '../../middlewares/validate-zod';
import * as swapsHandler from '../request-handlers/swaps';
import * as swapsValidation from '../validations/swaps';

const router = Router();

router.use(verifyApiKey());

// Bridging Requests
router.get(
  '/user/:userId/bridging',
  validateRequest(swapsValidation.listBridgingRequestsSchema),
  swapsHandler.listBridgingRequests
);
router.get(
  '/user/:userId/bridging/:bridgingRequestId',
  validateRequest(swapsValidation.retrieveBridgingRequestSchema),
  swapsHandler.retrieveBridgingRequest
);
router.post(
  '/user/:userId/bridging',
  validateRequest(swapsValidation.createBridgingRequestSchema),
  swapsHandler.createBridgingRequest
);
router.post(
  '/user/:userId/bridging/:bridgingRequestId/accept',
  validateRequest(swapsValidation.acceptBridgingRequestSchema),
  swapsHandler.acceptBridgingRequest
);

// Swaps
router.get('/user/:userId', validateRequest(swapsValidation.listSwapsSchema), swapsHandler.listSwaps);
router.get('/user/:userId/:swapId', validateRequest(swapsValidation.retrieveSwapSchema), swapsHandler.retrieveSwap);
router.post('/user/:userId', validateRequest(swapsValidation.createSwapSchema), swapsHandler.createSwap);
router.post('/user/:userId/:swapId/accept', validateRequest(swapsValidation.acceptSwapSchema), swapsHandler.acceptSwap);
router.post('/initialize', validateRequest(swapsValidation.initializeSwapSchema), swapsHandler.initializeSwap);
router.post('/finalize', validateRequest(swapsValidation.finalizeSwapSchema), swapsHandler.finalizeSwap);

export default router;
