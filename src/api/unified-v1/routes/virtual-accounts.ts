import { Router } from 'express';
import { verifyApiKey } from '../../middlewares/verify-api-key';
import * as virtualAccountsHandler from '../request-handlers/virtual-accounts';

const router = Router();

router.use(verifyApiKey());

// Virtual account routes
router.get('/', virtualAccountsHandler.getAllVirtualAccounts);
router.get('/:accountId', virtualAccountsHandler.getVirtualAccount);
router.post('/user/:userId', virtualAccountsHandler.createVirtualAccount);
router.patch('/:accountId', virtualAccountsHandler.updateVirtualAccount);
router.post('/:accountId/deactivate', virtualAccountsHandler.deactivateVirtualAccount);
router.post('/:accountId/reactivate', virtualAccountsHandler.reactivateVirtualAccount);

// Transactions
router.get('/transactions', virtualAccountsHandler.getAllVirtualAccountTransactions);

export default router;
