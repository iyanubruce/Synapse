import { Router } from 'express';
import { verifyApiKey } from '../../middlewares/verify-api-key';
import * as bankAccountsHandler from '../request-handlers/bank-accounts';

const router = Router();

router.use(verifyApiKey());

// Bank account routes
router.get('/', bankAccountsHandler.listBankAccounts);
router.get('/:accountId', bankAccountsHandler.getBankAccount);
router.post('/user/:userId', bankAccountsHandler.createBankAccount);
router.patch('/:accountId', bankAccountsHandler.updateBankAccount);
router.delete('/:accountId', bankAccountsHandler.deleteBankAccount);

// Whitelist routes
router.post('/:accountId/whitelist', bankAccountsHandler.addWhitelistAccount);
router.get('/:accountId/whitelist', bankAccountsHandler.listWhitelistAccounts);
router.delete('/:accountId/whitelist/:whitelistAccountId', bankAccountsHandler.removeWhitelistAccount);
router.delete('/:accountId/whitelist', bankAccountsHandler.clearWhitelistAccounts);

// Utility routes
router.post('/resolve', bankAccountsHandler.resolveBankAccount);

export default router;
