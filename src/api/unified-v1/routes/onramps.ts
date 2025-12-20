import { verifyApiKey } from '../../middlewares/verify-api-key';
import * as onrampHandler from '../request-handlers/onramps';
import { assignCryptoWalletProvider } from '../../../api/middlewares/assign-provider';
import { Router } from 'express';
const router = Router();

router.use(verifyApiKey());
router.use(assignCryptoWalletProvider());
// Offramps
// router.get('/user/:userId', onrampHandler.listOnramp);
// router.get('/:onrampId', onrampHandler.retrieveOfframp);
// router.post('/rate', onrampHandler.retrieveOfframpRate);
router.post('/', onrampHandler.createOfframp);
// router.post('/user/:userId/:onrampId/accept', onrampHandler.acceptOfframpQuote);

export default router;
