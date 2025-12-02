import { Router } from 'express';
import { verifyApiKey } from '../../middlewares/verify-api-key';
import * as swapsHandler from '../request-handlers/swaps';

const router = Router();

router.use(verifyApiKey());

// Bridging Requests
router.get('/user/:userId/bridging', swapsHandler.listBridgingRequests);
router.get('/user/:userId/bridging/:bridgingRequestId', swapsHandler.retrieveBridgingRequest);
router.post('/user/:userId/bridging', swapsHandler.createBridgingRequest);
router.post('/user/:userId/bridging/:bridgingRequestId/accept', swapsHandler.acceptBridgingRequest);

// Swaps
router.get('/user/:userId', swapsHandler.listSwaps);
router.get('/user/:userId/:swapId', swapsHandler.retrieveSwap);
router.post('/user/:userId', swapsHandler.createSwap);
router.post('/user/:userId/:swapId/accept', swapsHandler.acceptSwap);
router.post('/initialize', swapsHandler.initializeSwap);
router.post('/finalize', swapsHandler.finalizeSwap);

export default router;
