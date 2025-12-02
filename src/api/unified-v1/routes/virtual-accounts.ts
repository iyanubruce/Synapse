import { Router } from 'express';
import { verifyApiKey } from '../../middlewares/verify-api-key';
import { validateRequest } from '../../middlewares/validate-zod';
import * as virtualAccountsHandler from '../request-handlers/virtual-accounts';
import * as virtualAccountsValidation from '../validations/virtual-accounts';

const router = Router();

router.use(verifyApiKey());

// Virtual account routes
router.get(
  '/',
  validateRequest(virtualAccountsValidation.listVirtualAccountsSchema),
  virtualAccountsHandler.getAllVirtualAccounts
);
router.get(
  '/:accountId',
  validateRequest(virtualAccountsValidation.getVirtualAccountSchema),
  virtualAccountsHandler.getVirtualAccount
);
router.post(
  '/user/:userId',
  validateRequest(virtualAccountsValidation.createVirtualAccountSchema),
  virtualAccountsHandler.createVirtualAccount
);
router.patch(
  '/:accountId',
  validateRequest(virtualAccountsValidation.updateVirtualAccountSchema),
  virtualAccountsHandler.updateVirtualAccount
);
router.post(
  '/:accountId/deactivate',
  validateRequest(virtualAccountsValidation.accountIdParamsSchema),
  virtualAccountsHandler.deactivateVirtualAccount
);
router.post(
  '/:accountId/reactivate',
  validateRequest(virtualAccountsValidation.accountIdParamsSchema),
  virtualAccountsHandler.reactivateVirtualAccount
);

// Transactions
router.get(
  '/transactions',
  validateRequest(virtualAccountsValidation.listVirtualAccountTransactionsSchema),
  virtualAccountsHandler.getAllVirtualAccountTransactions
);

export default router;
