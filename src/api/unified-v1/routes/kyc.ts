import { Router } from 'express';
import { verifyApiKey } from '../../middlewares/verify-api-key';
import { validateRequest } from '../../middlewares/validate-zod';
import * as kycHandler from '../request-handlers/kyc';
import * as kycValidation from '../validations/kyc';

const router = Router();

router.use(verifyApiKey());

// KYC Status and Info
router.post('/statuses', validateRequest(kycValidation.listAllKycStatusesSchema), kycHandler.listAllKycStatuses);
router.get('/:userId/info', validateRequest(kycValidation.userIdParamsSchema), kycHandler.retrieveKycInfo);
router.get('/:userId/status', validateRequest(kycValidation.userIdParamsSchema), kycHandler.retrieveKycStatus);
router.get('/:userId/requirements', validateRequest(kycValidation.kycRequirementsSchema), kycHandler.retrieveKycRequirements);

// KYC Operations
router.patch('/:userId', validateRequest(kycValidation.updateKycSchema), kycHandler.updateKyc);
router.post('/:userId/submit', validateRequest(kycValidation.submitKycSchema), kycHandler.submitKyc);
router.post('/:userId/upgrade', validateRequest(kycValidation.upgradePersonKycSchema), kycHandler.upgradePersonKyc);

// Country Support
router.get('/countries/supported', validateRequest(kycValidation.userIdParamsSchema), kycHandler.getSupportedCountries);
router.get(
  '/countries/:countryCode/requirements',
  validateRequest(kycValidation.countryCodeParamsSchema),
  kycHandler.getCountryRequirements
);

export default router;
