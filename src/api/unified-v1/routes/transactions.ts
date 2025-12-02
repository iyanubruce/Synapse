import { Router } from 'express';
import { verifyApiKey } from '../../middlewares/verify-api-key';
import { validateRequest } from '../../middlewares/validate-zod';
import * as transactionsHandler from '../request-handlers/transactions';
import * as transactionsValidation from '../validations/transactions';

const router = Router();

router.use(verifyApiKey());

router.get('/', validateRequest(transactionsValidation.listTransactionsSchema), transactionsHandler.getAllTransactions);
router.get('/:transactionId', validateRequest(transactionsValidation.getTransactionSchema), transactionsHandler.getTransaction);
router.post(
  '/user/:userId/crypto-transfer',
  validateRequest(transactionsValidation.createCryptoTransferSchema),
  transactionsHandler.createCryptoTransfer
);
router.post(
  '/user/:userId/crypto-transfer/batch',
  validateRequest(transactionsValidation.createBatchCryptoTransferSchema),
  transactionsHandler.createBatchCryptoTransfer
);

export default router;
