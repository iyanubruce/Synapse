import { Router } from 'express';
import { verifyApiKey } from '../../middlewares/verify-api-key';
import * as offrampHandler from '../request-handlers/offramps';
import { assignCryptoWalletProvider } from '../../../api/middlewares/assign-provider';
const router = Router();

router.use(verifyApiKey());
router.use(assignCryptoWalletProvider());
// Offramps
router.get('/user/:userId', offrampHandler.listOfframps);
router.get('/user/:userId/:offrampId', offrampHandler.retrieveOfframp);
router.post('/user/:userId/rate', offrampHandler.retrieveOfframpRate);
router.post('/user/:userId', offrampHandler.createOfframp);
router.post('/user/:userId/:offrampId/accept', offrampHandler.acceptOfframpQuote);

export default router;
