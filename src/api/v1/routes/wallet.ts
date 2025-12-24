import { Router } from 'express';
import * as stripeRequestHandler from '../../request-handlers/wallet';
import authenticate from '../../middlewares/user-auth';
import { validate } from '../../middlewares/validate';
import { fundingPaymentSchema } from '../../../validations/wallet';
const walletRouter = Router();

walletRouter.use(authenticate());

// Account Funding Flow
walletRouter.post('/fund', validate(fundingPaymentSchema), stripeRequestHandler.initiateFundingPayment);
walletRouter.get('/intent/:paymentIntentId', stripeRequestHandler.getPaymentIntentStatus);
walletRouter.get('/payment-requests', stripeRequestHandler.getPaymentRequests);

export default walletRouter;
