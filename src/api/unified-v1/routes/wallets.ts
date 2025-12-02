import { Router } from 'express';
import { verifyApiKey } from '../../middlewares/verify-api-key';
import * as walletsHandler from '../request-handlers/wallets';

const router = Router();

router.use(verifyApiKey());

// Wallet Balance
router.get('/user/:userId/balance', walletsHandler.retrieveWalletBalance);
router.post('/user/:userId/add', walletsHandler.addWallets);

// External Wallets
router.get('/user/:userId/external', walletsHandler.listExternalWallets);
router.get('/user/:userId/external/:externalWalletId', walletsHandler.retrieveExternalWallet);
router.post('/user/:userId/external', walletsHandler.createExternalWallet);

// Wallet Deposits
router.get('/user/:userId/deposits', walletsHandler.listWalletDeposits);
router.get('/user/:userId/deposits/:depositId', walletsHandler.retrieveWalletDeposit);

// Wallet Accounts
router.get('/accounts', walletsHandler.listWalletAccounts);
router.get('/accounts/:accountId', walletsHandler.fetchWalletAccount);

// Deposits
router.get('/deposits', walletsHandler.listDeposits);
router.get('/deposits/:depositId', walletsHandler.fetchDeposit);
router.post('/deposits/mock', walletsHandler.mockDeposit);

// Brail Wallet
router.get('/', walletsHandler.getWallets);

export default router;
