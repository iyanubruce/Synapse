import { Router } from 'express';
import { verifyApiKey } from '../../middlewares/verify-api-key';
import * as transactionsHandler from '../request-handlers/transactions';

const router = Router();

router.use(verifyApiKey());

router.get('/', transactionsHandler.getAllTransactions);
router.get('/:transactionId', transactionsHandler.getTransaction);
router.post('/user/:userId/crypto-transfer', transactionsHandler.createCryptoTransfer);
router.post('/user/:userId/crypto-transfer/batch', transactionsHandler.createBatchCryptoTransfer);

export default router;
