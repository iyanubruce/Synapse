import { Router } from 'express';
import * as virtualAccountRequestHandler from '../../request-handlers/virtual-account';
import authenticate from '../../middlewares/user-auth';
import { validate } from '../../middlewares/validate';
import {
  convertCurrencySchema,
  getExchangeRateSchema,
  getVirtualAccountByIdSchema,
  getWorkspaceTransactionHistorySchema,
  getFinancialAccountTransactionHistorySchema
} from '../../../validations/wallet';

const virtualAccountRouter = Router();

virtualAccountRouter.use(authenticate());

virtualAccountRouter.get('/', virtualAccountRequestHandler.getVirtualAccounts);

virtualAccountRouter.get('/id/:id', validate(getVirtualAccountByIdSchema), virtualAccountRequestHandler.getVirtualAccountById);

virtualAccountRouter.get('/exchange-rate', validate(getExchangeRateSchema), virtualAccountRequestHandler.getExchangeRate);

virtualAccountRouter.post('/convert-currency', validate(convertCurrencySchema), virtualAccountRequestHandler.convertCurrency);

virtualAccountRouter.get(
  '/workspace',
  validate(getWorkspaceTransactionHistorySchema),
  virtualAccountRequestHandler.getWorkspaceTransactionHistory
);

virtualAccountRouter.get(
  '/account/:id',
  validate(getFinancialAccountTransactionHistorySchema),
  virtualAccountRequestHandler.getFinancialAccountTransactionHistory
);

export default virtualAccountRouter;
