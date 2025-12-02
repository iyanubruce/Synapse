import { Router } from 'express';
import { verifyApiKey } from '../../middlewares/verify-api-key';
import { validateRequest } from '../../middlewares/validate-zod';
import * as bankAccountsHandler from '../request-handlers/bank-accounts';
import * as bankAccountsValidation from '../validations/bank-accounts';

const router = Router();

router.use(verifyApiKey());

// Bank account routes
router.get('/', validateRequest(bankAccountsValidation.listBankAccountsSchema), bankAccountsHandler.listBankAccounts);
router.get('/:accountId', validateRequest(bankAccountsValidation.getBankAccountSchema), bankAccountsHandler.getBankAccount);
router.post(
  '/user/:userId',
  validateRequest(bankAccountsValidation.createBankAccountSchema),
  bankAccountsHandler.createBankAccount
);
router.patch(
  '/:accountId',
  validateRequest(bankAccountsValidation.updateBankAccountSchema),
  bankAccountsHandler.updateBankAccount
);
router.delete(
  '/:accountId',
  validateRequest(bankAccountsValidation.deleteBankAccountSchema),
  bankAccountsHandler.deleteBankAccount
);

// Whitelist routes
router.post(
  '/:accountId/whitelist',
  validateRequest(bankAccountsValidation.addWhitelistAccountSchema),
  bankAccountsHandler.addWhitelistAccount
);
router.get(
  '/:accountId/whitelist',
  validateRequest(bankAccountsValidation.getBankAccountSchema),
  bankAccountsHandler.listWhitelistAccounts
);
router.delete(
  '/:accountId/whitelist/:whitelistAccountId',
  validateRequest(bankAccountsValidation.whitelistAccountIdSchema),
  bankAccountsHandler.removeWhitelistAccount
);
router.delete(
  '/:accountId/whitelist',
  validateRequest(bankAccountsValidation.getBankAccountSchema),
  bankAccountsHandler.clearWhitelistAccounts
);

// Utility routes
router.post('/resolve', validateRequest(bankAccountsValidation.resolveBankAccountSchema), bankAccountsHandler.resolveBankAccount);

export default router;
