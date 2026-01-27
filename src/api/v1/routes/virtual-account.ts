import { Router } from 'express';
import * as virtualAccountRequestHandler from '../../request-handlers/virtual-account';
import authenticate from '../../middlewares/user-auth';
import { validate } from '../../middlewares/validate';
import { convertCurrencySchema, getExchangeRateSchema, getVirtualAccountByIdSchema } from '../../../validations/wallet';

const virtualAccountRouter = Router();

virtualAccountRouter.use(authenticate());

virtualAccountRouter.get('/', virtualAccountRequestHandler.getVirtualAccounts);

virtualAccountRouter.get('/:id', validate(getVirtualAccountByIdSchema), virtualAccountRequestHandler.getVirtualAccountById);

virtualAccountRouter.get('/exchange-rate', validate(getExchangeRateSchema), virtualAccountRequestHandler.getExchangeRate);

virtualAccountRouter.post('/convert-currency', validate(convertCurrencySchema), virtualAccountRequestHandler.convertCurrency);

export default virtualAccountRouter;
