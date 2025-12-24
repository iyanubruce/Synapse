import { Router } from 'express';
import { verifyApiKey } from '../../middlewares/verify-api-key';
import * as payoutsHandler from '../request-handlers/payouts';

const router = Router();

router.use(verifyApiKey());
console.log('Payouts router initialized');
// Payout Destinations
router.post('/user/:userId/destinations', payoutsHandler.createPayoutDestination);
router.get('/destinations', payoutsHandler.listPayoutDestinations);
router.get('/destinations/:destinationId', payoutsHandler.fetchPayoutDestination);

// Payouts
router.post('/create', payoutsHandler.createPayout);
router.get('/', payoutsHandler.listPayouts);
router.get('/payout/:payoutId', payoutsHandler.fetchPayout);
router.post('/:payoutId/finalize', payoutsHandler.finalizePayout);
router.post('/:payoutId/documents', payoutsHandler.attachPayoutDocument);

// Beneficiaries
router.post('/beneficiaries', payoutsHandler.addBeneficiary);
router.get('/beneficiaries', payoutsHandler.listBeneficiaries);
router.get('/beneficiaries/:beneficiaryId', payoutsHandler.getBeneficiary);

// Supported Banks
router.get('/banks/:countryCode', payoutsHandler.listSupportedBanks);

// Exchange Rates
router.get('/exchange-rates', payoutsHandler.getAllExchangeRates);
router.get('/exchange-rates/:currency', payoutsHandler.getExchangeRateByCurrency);

export default router;
