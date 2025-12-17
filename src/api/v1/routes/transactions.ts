import { Router } from 'express';
import authenticate from '../../middlewares/user-auth';
import { validate } from '../../middlewares/validate';
import {
  GetAllTransactionsSchema,
  GetTransactionSchema,
  CreateCryptoTransferSchema,
  CreateBatchCryptoTransferSchema
} from '../../../validations/transactions';
import * as transactionRequestHandlers from '../../request-handlers/transactions';

const transactionsRouter = Router();
transactionsRouter.use(authenticate());

// Get all transactions with optional filters
transactionsRouter.get('/', validate(GetAllTransactionsSchema), transactionRequestHandlers.getAllTransactions);

// Get single transaction
transactionsRouter.get('/:transactionId', validate(GetTransactionSchema), transactionRequestHandlers.getTransaction);

// Create crypto transfer (HiFi Bridge only)
transactionsRouter.post(
  '/crypto-transfer',
  validate(CreateCryptoTransferSchema),
  transactionRequestHandlers.createCryptoTransfer
);

// Create batch crypto transfer (HiFi Bridge only)
transactionsRouter.post(
  '/batch-crypto-transfer',
  validate(CreateBatchCryptoTransferSchema),
  transactionRequestHandlers.createBatchCryptoTransfer
);

export default transactionsRouter;
