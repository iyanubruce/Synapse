import { Router } from 'express';
import { verifyApiKey } from '../../middlewares/verify-api-key';
import { validateRequest } from '../../middlewares/validate-zod';
import * as walletsHandler from '../request-handlers/wallets';
import * as walletsValidation from '../validations/wallets';
import { assignCryptoWalletProvider } from '../../../api/middlewares/assign-provider';
const router = Router();

router.use(verifyApiKey());
// router.use(assignCryptoWalletProvider()); // Placeholder for any wallet-specific middleware
router.get('/user/:userId/balance', assignCryptoWalletProvider(), walletsHandler.retrieveWalletBalance);
router.post('/user/:userId/add', assignCryptoWalletProvider(), walletsHandler.addWallets);

// External Wallets
router.get(
  '/user/:userId/external',
  validateRequest(walletsValidation.listExternalWalletsSchema),
  walletsHandler.listExternalWallets
);
router.get('/user/:userId/external/:externalWalletId', assignCryptoWalletProvider(), walletsHandler.retrieveExternalWallet);
router.post('/user/:userId/external', assignCryptoWalletProvider(), walletsHandler.createExternalWallet);

// Wallet Deposits
router.get('/user/:userId/deposits', assignCryptoWalletProvider(), walletsHandler.listWalletDeposits);
router.get('/user/:userId/deposits/:depositId', assignCryptoWalletProvider(), walletsHandler.retrieveWalletDeposit);

// Wallet Accounts
router.get('/accounts', validateRequest(walletsValidation.listWalletAccountsSchema), walletsHandler.listWalletAccounts);
router.get(
  '/accounts/:accountId',
  validateRequest(walletsValidation.fetchWalletAccountSchema),
  walletsHandler.fetchWalletAccount
);

// Deposits
router.get('/deposits', validateRequest(walletsValidation.listDepositsSchema), walletsHandler.listDeposits);
router.get('/deposits/:depositId', validateRequest(walletsValidation.fetchDepositSchema), walletsHandler.fetchDeposit);
router.post('/deposits/mock', validateRequest(walletsValidation.mockDepositSchema), walletsHandler.mockDeposit);

// Brails Wallet
router.get('/', validateRequest(walletsValidation.getWalletsSchema), walletsHandler.getWallets);
export default router;
