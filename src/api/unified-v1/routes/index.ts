import { Router } from 'express';
import userRouter from './user';
import kycRouter from './kyc';
import documentsRouter from './documents';
import ubosRouter from './ubos';
import bankAccountsRouter from './bank-accounts';
import virtualAccountsRouter from './virtual-accounts';
import cardsRouter from './cards';
import walletsRouter from './wallets';
import transactionsRouter from './transactions';
import swapsRouter from './swaps';
import payoutsRouter from './payouts';
import providerSpecificRouter from './provider-specific';
import offramps from './offramps';
import onramps from './onramps';

const unifiedV1Router = Router();

// Core user management
unifiedV1Router.use('/users', userRouter);

// KYC and compliance
unifiedV1Router.use('/kyc', kycRouter);
unifiedV1Router.use('/documents', documentsRouter);
unifiedV1Router.use('/ubos', ubosRouter);

// Financial accounts
unifiedV1Router.use('/bank-accounts', bankAccountsRouter);
unifiedV1Router.use('/virtual-accounts', virtualAccountsRouter);
unifiedV1Router.use('/cards', cardsRouter);
unifiedV1Router.use('/wallets', walletsRouter);

// Transactions and transfers
unifiedV1Router.use('/transactions', transactionsRouter);
unifiedV1Router.use('/swaps', swapsRouter);

// Payouts
unifiedV1Router.use('/payouts', payoutsRouter);

//Offramps
unifiedV1Router.use('/offramps', offramps);

// Onramps
unifiedV1Router.use('/onramps', onramps);
// Provider-specific endpoints
unifiedV1Router.use('/provider', providerSpecificRouter);

export default unifiedV1Router;
