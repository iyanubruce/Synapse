import { Router } from 'express';
import { verifyApiKey } from '../../middlewares/verify-api-key';
import { validateRequest } from '../../middlewares/validate-zod';
import * as payoutsHandler from '../request-handlers/payouts';
import * as payoutsValidation from '../validations/payouts';

const router = Router();

router.use(verifyApiKey());

// Payout Destinations
router.post(
  '/user/:userId/destinations',
  validateRequest(payoutsValidation.createPayoutDestinationSchema),
  payoutsHandler.createPayoutDestination
);
router.get(
  '/user/:userId/destinations',
  validateRequest(payoutsValidation.listPayoutDestinationsSchema),
  payoutsHandler.listPayoutDestinations
);
router.get(
  '/user/:userId/destinations/:destinationId',
  validateRequest(payoutsValidation.fetchPayoutDestinationSchema),
  payoutsHandler.fetchPayoutDestination
);

// Payouts
router.post('/user/:userId', validateRequest(payoutsValidation.createPayoutSchema), payoutsHandler.createPayout);
router.get('/user/:userId', validateRequest(payoutsValidation.listPayoutsSchema), payoutsHandler.listPayouts);
router.get('/user/:userId/:payoutId', validateRequest(payoutsValidation.fetchPayoutSchema), payoutsHandler.fetchPayout);
router.post('/:payoutId/finalize', validateRequest(payoutsValidation.finalizePayoutSchema), payoutsHandler.finalizePayout);
router.post(
  '/:payoutId/documents',
  validateRequest(payoutsValidation.attachPayoutDocumentSchema),
  payoutsHandler.attachPayoutDocument
);

// Offramps
router.get('/user/:userId/offramps', validateRequest(payoutsValidation.listOfframpsSchema), payoutsHandler.listOfframps);
router.get(
  '/user/:userId/offramps/:offrampId',
  validateRequest(payoutsValidation.retrieveOfframpSchema),
  payoutsHandler.retrieveOfframp
);
router.post(
  '/user/:userId/offramps/rate',
  validateRequest(payoutsValidation.retrieveOfframpRateSchema),
  payoutsHandler.retrieveOfframpRate
);
router.post('/user/:userId/offramps', validateRequest(payoutsValidation.createOfframpSchema), payoutsHandler.createOfframp);
router.post(
  '/user/:userId/offramps/:offrampId/accept',
  validateRequest(payoutsValidation.acceptOfframpQuoteSchema),
  payoutsHandler.acceptOfframpQuote
);

// Beneficiaries
router.post(
  '/user/:userId/beneficiaries',
  validateRequest(payoutsValidation.addBeneficiarySchema),
  payoutsHandler.addBeneficiary
);
router.get(
  '/user/:userId/beneficiaries',
  validateRequest(payoutsValidation.listBeneficiariesSchema),
  payoutsHandler.listBeneficiaries
);
router.get(
  '/user/:userId/beneficiaries/:beneficiaryId',
  validateRequest(payoutsValidation.getBeneficiarySchema),
  payoutsHandler.getBeneficiary
);

// Supported Banks
router.get('/banks/:countryCode', validateRequest(payoutsValidation.listSupportedBanksSchema), payoutsHandler.listSupportedBanks);

// Exchange Rates
router.get('/exchange-rates', validateRequest(payoutsValidation.getAllExchangeRatesSchema), payoutsHandler.getAllExchangeRates);
router.get(
  '/exchange-rates/:currency',
  validateRequest(payoutsValidation.getExchangeRateByCurrencySchema),
  payoutsHandler.getExchangeRateByCurrency
);

export default router;
