import { Router } from 'express';
import { verifyApiKey } from '../../middlewares/verify-api-key';
import * as payoutsHandler from '../request-handlers/payouts';

const router = Router();

router.use(verifyApiKey());

// Payout Destinations
router.post('/user/:userId/destinations', payoutsHandler.createPayoutDestination);
router.get('/user/:userId/destinations', payoutsHandler.listPayoutDestinations);
router.get('/user/:userId/destinations/:destinationId', payoutsHandler.fetchPayoutDestination);

// Payouts
router.post('/user/:userId', payoutsHandler.createPayout);
router.get('/user/:userId', payoutsHandler.listPayouts);
router.get('/user/:userId/:payoutId', payoutsHandler.fetchPayout);
router.post('/:payoutId/finalize', payoutsHandler.finalizePayout);
router.post('/:payoutId/documents', payoutsHandler.attachPayoutDocument);

// Offramps
router.get('/user/:userId/offramps', payoutsHandler.listOfframps);
router.get('/user/:userId/offramps/:offrampId', payoutsHandler.retrieveOfframp);
router.post('/user/:userId/offramps/rate', payoutsHandler.retrieveOfframpRate);
router.post('/user/:userId/offramps', payoutsHandler.createOfframp);
router.post('/user/:userId/offramps/:offrampId/accept', payoutsHandler.acceptOfframpQuote);

// Beneficiaries
router.post('/user/:userId/beneficiaries', payoutsHandler.addBeneficiary);
router.get('/user/:userId/beneficiaries', payoutsHandler.listBeneficiaries);
router.get('/user/:userId/beneficiaries/:beneficiaryId', payoutsHandler.getBeneficiary);

// Supported Banks
router.get('/banks/:countryCode', payoutsHandler.listSupportedBanks);

// Exchange Rates
router.get('/exchange-rates', payoutsHandler.getAllExchangeRates);
router.get('/exchange-rates/:currency', payoutsHandler.getExchangeRateByCurrency);

export default router;
