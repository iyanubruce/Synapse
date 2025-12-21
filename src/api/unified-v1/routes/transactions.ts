import { Router } from 'express';
import { verifyApiKey } from '../../middlewares/verify-api-key';
import { validateRequest } from '../../middlewares/validate-zod';
import * as transactionsHandler from '../request-handlers/transactions';
import * as transactionsValidation from '../validations/transactions';

const router = Router();

router.use(verifyApiKey());

router.get('/', transactionsHandler.getAllTransactions);
router.get('/:transactionId', transactionsHandler.getTransaction);
router.post('/crypto-transfer', transactionsHandler.createCryptoTransfer);
router.post('/crypto-transfer/batch', transactionsHandler.createBatchCryptoTransfer);

export default router;
