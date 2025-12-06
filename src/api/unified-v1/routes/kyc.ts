import { Router } from 'express';
import { verifyApiKey } from '../../middlewares/verify-api-key';
import { validateRequest } from '../../middlewares/validate-zod';
import * as kycHandler from '../request-handlers/kyc';
import * as kycValidation from '../validations/kyc';

const router = Router();

router.use(verifyApiKey());

// KYC Status and Info
router.get('/statuses', kycHandler.listAllKycStatuses);
router.get('/:userId/info', kycHandler.retrieveKycInfo);
router.get('/:userId/status', kycHandler.retrieveKycStatus);
router.get('/:userId/requirements', kycHandler.retrieveKycRequirements);

// KYC Operations
router.patch('/:userId', validateRequest(kycValidation.updateKycSchema), kycHandler.updateKyc);
router.post('/:userId/submit', validateRequest(kycValidation.submitKycSchema), kycHandler.submitKyc);
router.post('/:userId/upgrade', kycHandler.upgradePersonKyc);

// Country Support
router.get('/countries/supported', kycHandler.getSupportedCountries);
router.get('/countries/:countryCode/requirements', kycHandler.getCountryRequirements);

export default router;
