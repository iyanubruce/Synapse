import { Router } from 'express';
import { verifyApiKey } from '../../middlewares/verify-api-key';
import { validateRequest } from '../../middlewares/validate-zod';
import * as virtualAccountsHandler from '../request-handlers/virtual-accounts';
import * as virtualAccountsValidation from '../validations/virtual-accounts';
import { assignVirtualAccountProvider } from '../../middlewares/assign-provider';
import routingRouter from 'src/api/v1/routes/routing';
const router = Router();

router.use(verifyApiKey());
router.use(assignVirtualAccountProvider());
// Virtual account routes
router.get('/', virtualAccountsHandler.getAllVirtualAccounts);
router.get('/:accountId', virtualAccountsHandler.getVirtualAccount);
router.post('/user/:userId', virtualAccountsHandler.createVirtualAccount);
router.post('/user-and-account', virtualAccountsHandler.createUserAndVirtualAccount);
router.patch(
  '/:accountId',
  validateRequest(virtualAccountsValidation.updateVirtualAccountSchema),
  virtualAccountsHandler.updateVirtualAccount
);
router.post('/:accountId/deactivate', virtualAccountsHandler.deactivateVirtualAccount);
router.post('/:accountId/reactivate', virtualAccountsHandler.reactivateVirtualAccount);

// Transactions
router.get('/transactions', virtualAccountsHandler.getAllVirtualAccountTransactions);

export default router;
