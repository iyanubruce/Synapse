import mongoose from 'mongoose';
import { GraphAdapter } from '../GraphAdapter';
import * as FinancialAccountRepo from '../../../database/repositories/financial-account';
import * as IntegrationUserRepo from '../../../database/repositories/integrations/user';
import * as IntegrationCardRepo from '../../../database/repositories/integrations/card';
import * as IntegrationAccountRepo from '../../../database/repositories/integrations/account';
import { FinancialAccountAttributes } from '../../../database/models/financial-account';
import { IntegrationUserAttributes } from '../../../database/models/integrations/user';
import { IntegrationCardAttributes } from '../../../database/models/integrations/card';
import { IntegrationAccountAttributes } from '../../../database/models/integrations/account';
import { IntegrationProvider, IntegrationUserType } from '../../../constants/integrations';
import { CurrencyEnum } from '../../../database/models/financial-account';
import config from '../../../config/env';
import logger from '../../../utils/logger';
import { PayoutDestinationType } from '../../../interfaces/unified';
import { convertCurrency } from '../../../cron/tasks/update-exchange-rates';

const MONGODB_TEST_URI = config.application.testing.database.mongodb_uri;
const MAX_RETRIES = 5;
const RETRY_DELAY_MS = 1000;

// Mock Graph integration
jest.mock('../../../integrations/graph');

// Mock currency conversion
jest.mock('../../../cron/tasks/update-exchange-rates', () => ({
  convertCurrency: jest.fn()
}));

describe('Graph Adapter - Financial Account Integration Tests', () => {
  let adapter: GraphAdapter;
  let testWorkspaceId: mongoose.Types.ObjectId;
  let testFinancialAccount: FinancialAccountAttributes;
  let testIntegrationUser: IntegrationUserAttributes;
  let testCard: IntegrationCardAttributes;
  let testBankAccount: IntegrationAccountAttributes;

  beforeAll(async () => {
    if (!MONGODB_TEST_URI) {
      throw new Error(
        'MONGODB_TEST_URI environment variable is not set. Please set it to run integration tests.\n' +
          'Example: MONGODB_TEST_URI="mongodb://localhost:27017/test-db" npm test'
      );
    }

    if (mongoose.connection.readyState === 0) {
      let attempts = 0;
      while (attempts < MAX_RETRIES) {
        try {
          await mongoose.connect(MONGODB_TEST_URI);
          break;
        } catch (error: unknown) {
          attempts++;
          logger.warn(`⚠️ MongoDB connection attempt ${attempts} failed: ${(error as Error).message}`);

          if (attempts < MAX_RETRIES) {
            await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS));
          }
        }
      }
      if (attempts >= MAX_RETRIES) {
        const errorMessage = 'Failed to connect to MongoDB after maximum retries';
        logger.error(`⚠️ ${errorMessage}`);
        throw new Error(errorMessage);
      }
    }
  }, 30000);

  afterAll(async () => {
    await mongoose.connection.dropDatabase();
    await mongoose.connection.close();
  });

  beforeEach(async () => {
    const collections = mongoose.connection.collections;
    for (const key in collections) {
      await collections[key].deleteMany({});
    }

    adapter = new GraphAdapter();
    testWorkspaceId = new mongoose.Types.ObjectId();

    testFinancialAccount = await FinancialAccountRepo.createFinancialAccount({
      workspaceId: testWorkspaceId,
      balance: 100000,
      currency: CurrencyEnum.USD,
      stripeCustomerId: 'stripe-customer-123',
      status: 'active',
      environment: 'production'
    } as any);

    testIntegrationUser = await IntegrationUserRepo.createIntegrationUser({
      workspaceId: testWorkspaceId,
      provider: IntegrationProvider.Graph,
      providerUserId: 'graph-user-123',
      userType: IntegrationUserType.Individual,
      email: 'test@example.com',
      firstName: 'John',
      lastName: 'Doe',
      environment: 'production',
      raw: {}
    });

    testCard = await IntegrationCardRepo.createIntegrationCard({
      workspaceId: testWorkspaceId,
      integrationUserId: testIntegrationUser._id,
      provider: IntegrationProvider.Graph,
      providerCardId: 'graph-card-123',
      status: 'active',
      currency: 'USD',
      balance: { current: 50000, available: 50000 },
      cardType: 'virtual',
      environment: 'production',
      raw: {}
    } as any);

    testBankAccount = await IntegrationAccountRepo.createIntegrationAccount({
      workspaceId: testWorkspaceId,
      integrationUserId: testIntegrationUser._id,
      provider: IntegrationProvider.Graph,
      providerAccountId: 'graph-account-123',
      accountType: 'bank',
      currency: 'USD',
      environment: 'production',
      raw: {}
    } as any);

    jest.clearAllMocks();
  });

  describe('createCard - Financial Account Deductions', () => {
    it('should deduct card creation charge from financial account', async () => {
      const mockCardResponse = {
        status: 'success',
        data: {
          id: 'graph-card-new',
          status: 'active',
          balance: 0,
          label: 'Test Card',
          currency: 'USD'
        }
      };

      (adapter as any).graph = {
        GraphRequests: {
          createCard: jest.fn().mockResolvedValue(mockCardResponse)
        }
      };

      const initialBalance = testFinancialAccount.balance;
      const expectedCharge = config.charges.virtualCardCreationCharge / 100;

      await adapter.createCard(testWorkspaceId.toString(), testIntegrationUser._id.toString(), {
        label: 'Test Card',
        funding_amount: 0
      } as any);

      const updatedAccount = await FinancialAccountRepo.getFinancialAccountByWorkspaceIdAndCurrency(
        testWorkspaceId,
        CurrencyEnum.USD
      );

      expect(updatedAccount?.balance).toBe(initialBalance - expectedCharge);
    });

    it('should deduct card creation charge plus funding amount', async () => {
      const mockCardResponse = {
        status: 'success',
        data: {
          id: 'graph-card-funded',
          status: 'active',
          balance: 10000,
          currency: 'USD'
        }
      };

      (adapter as any).graph = {
        GraphRequests: {
          createCard: jest.fn().mockResolvedValue(mockCardResponse)
        }
      };

      const initialBalance = testFinancialAccount.balance;
      const fundingAmount = 10000;
      const expectedCharge = config.charges.virtualCardCreationCharge / 100 + fundingAmount / 100;

      await adapter.createCard(testWorkspaceId.toString(), testIntegrationUser._id.toString(), {
        label: 'Test Card Funded',
        funding_amount: fundingAmount
      } as any);

      const updatedAccount = await FinancialAccountRepo.getFinancialAccountByWorkspaceIdAndCurrency(
        testWorkspaceId,
        CurrencyEnum.USD
      );

      expect(updatedAccount?.balance).toBe(initialBalance - expectedCharge);
    });

    it('should handle zero funding amount', async () => {
      const mockCardResponse = {
        status: 'success',
        data: {
          id: 'graph-card-zero',
          status: 'active',
          balance: 0,
          label: 'Test Card Zero',
          currency: 'USD'
        }
      };

      (adapter as any).graph = {
        GraphRequests: {
          createCard: jest.fn().mockResolvedValue(mockCardResponse)
        }
      };

      const initialBalance = testFinancialAccount.balance;
      const expectedCharge = config.charges.virtualCardCreationCharge / 100;

      await adapter.createCard(testWorkspaceId.toString(), testIntegrationUser._id.toString(), {
        label: 'Test Card Zero',
        funding_amount: 0
      } as any);

      const updatedAccount = await FinancialAccountRepo.getFinancialAccountByWorkspaceIdAndCurrency(
        testWorkspaceId,
        CurrencyEnum.USD
      );

      expect(updatedAccount?.balance).toBe(initialBalance - expectedCharge);
    });

    it('should handle large funding amounts', async () => {
      await FinancialAccountRepo.updateFinancialAccount(testFinancialAccount._id, { balance: 1000000 });

      const mockCardResponse = {
        status: 'success',
        data: {
          id: 'graph-card-large',
          status: 'active',
          balance: 500000,
          currency: 'USD'
        }
      };

      (adapter as any).graph = {
        GraphRequests: {
          createCard: jest.fn().mockResolvedValue(mockCardResponse)
        }
      };

      const initialBalance = 1000000;
      const fundingAmount = 500000;
      const expectedCharge = config.charges.virtualCardCreationCharge / 100 + fundingAmount / 100;

      await adapter.createCard(testWorkspaceId.toString(), testIntegrationUser._id.toString(), {
        label: 'Test Card Large',
        funding_amount: fundingAmount
      } as any);

      const updatedAccount = await FinancialAccountRepo.getFinancialAccountByWorkspaceIdAndCurrency(
        testWorkspaceId,
        CurrencyEnum.USD
      );

      expect(updatedAccount?.balance).toBe(initialBalance - expectedCharge);
    });

    it('should rollback on external API failure', async () => {
      (adapter as any).graph = {
        GraphRequests: {
          createCard: jest.fn().mockRejectedValue(new Error('API Error'))
        }
      };

      const initialBalance = testFinancialAccount.balance;

      await expect(
        adapter.createCard(testWorkspaceId.toString(), testIntegrationUser._id.toString(), {
          label: 'Test Card Rollback',
          funding_amount: 10000
        } as any)
      ).rejects.toThrow('API Error');

      const updatedAccount = await FinancialAccountRepo.getFinancialAccountByWorkspaceIdAndCurrency(
        testWorkspaceId,
        CurrencyEnum.USD
      );

      expect(updatedAccount?.balance).toBe(initialBalance);
    });

    it('should throw error when financial account does not exist', async () => {
      const nonExistentWorkspaceId = new mongoose.Types.ObjectId();

      await expect(
        adapter.createCard(nonExistentWorkspaceId.toString(), testIntegrationUser._id.toString(), {
          label: 'Test Card',
          funding_amount: 10000
        } as any)
      ).rejects.toThrow('not found');
    });

    it('should throw error when insufficient funds', async () => {
      await FinancialAccountRepo.updateFinancialAccount(testFinancialAccount._id, { balance: 1 });

      await expect(
        adapter.createCard(testWorkspaceId.toString(), testIntegrationUser._id.toString(), {
          label: 'Test Card',
          funding_amount: 100000
        } as any)
      ).rejects.toThrow();
    });
  });

  describe('createBankAccount - Financial Account Deductions', () => {
    it('should deduct bank account creation charge', async () => {
      const mockAccountResponse = {
        status: 'success',
        data: {
          id: 'graph-bank-new',
          status: 'active',
          currency: 'USD',
          balance: 0,
          account_name: 'Test Account',
          account_number: '987654321',
          routing_number: '123456789',
          bank_name: 'Test Bank',
          bank_code: 'TEST'
        }
      };

      (adapter as any).graph = {
        GraphRequests: {
          createAccount: jest.fn().mockResolvedValue(mockAccountResponse),
          fetchBankAccount: jest.fn().mockResolvedValue(mockAccountResponse)
        }
      };

      const initialBalance = testFinancialAccount.balance;
      const expectedCharge = config.charges.bankAccountCreationCharge / 100;

      await adapter.createBankAccount(testWorkspaceId.toString(), testIntegrationUser._id.toString(), {
        routing_number: '123456789',
        account_number: '987654321'
      } as any);

      const updatedAccount = await FinancialAccountRepo.getFinancialAccountByWorkspaceIdAndCurrency(
        testWorkspaceId,
        CurrencyEnum.USD
      );

      expect(updatedAccount?.balance).toBe(initialBalance - expectedCharge);
    });

    it('should rollback on external API failure', async () => {
      (adapter as any).graph = {
        GraphRequests: {
          createAccount: jest.fn().mockRejectedValue(new Error('API Error'))
        }
      };

      const initialBalance = testFinancialAccount.balance;

      await expect(
        adapter.createBankAccount(testWorkspaceId.toString(), testIntegrationUser._id.toString(), {
          routing_number: '123456789',
          account_number: '987654321'
        } as any)
      ).rejects.toThrow('API Error');

      const updatedAccount = await FinancialAccountRepo.getFinancialAccountByWorkspaceIdAndCurrency(
        testWorkspaceId,
        CurrencyEnum.USD
      );

      expect(updatedAccount?.balance).toBe(initialBalance);
    });

    it('should throw error when financial account does not exist', async () => {
      const nonExistentWorkspaceId = new mongoose.Types.ObjectId();

      await expect(
        adapter.createBankAccount(nonExistentWorkspaceId.toString(), testIntegrationUser._id.toString(), {
          routing_number: '123456789',
          account_number: '987654321'
        } as any)
      ).rejects.toThrow('not found');
    });
  });

  describe('fundCard - Financial Account Deductions', () => {
    it('should deduct funding amount from financial account', async () => {
      const mockFundResponse = {
        status: 'success',
        data: {
          id: 'graph-txn-1',
          status: 'successful',
          amount: 10000,
          currency: 'USD'
        }
      };

      (adapter as any).graph = {
        GraphRequests: {
          fundCard: jest.fn().mockResolvedValue(mockFundResponse)
        }
      };

      const initialBalance = testFinancialAccount.balance;
      const fundingAmount = 10000;
      const expectedCharge = fundingAmount / 100;

      await adapter.fundCard(testWorkspaceId.toString(), {
        cardId: testCard._id.toString(),
        amount: fundingAmount
      } as any);

      const updatedAccount = await FinancialAccountRepo.getFinancialAccountByWorkspaceIdAndCurrency(
        testWorkspaceId,
        CurrencyEnum.USD
      );

      expect(updatedAccount?.balance).toBe(initialBalance - expectedCharge);
    });

    it('should handle small funding amounts', async () => {
      const mockFundResponse = {
        status: 'success',
        data: {
          id: 'graph-txn-small',
          status: 'successful',
          amount: 100,
          currency: 'USD'
        }
      };

      (adapter as any).graph = {
        GraphRequests: {
          fundCard: jest.fn().mockResolvedValue(mockFundResponse)
        }
      };

      const initialBalance = testFinancialAccount.balance;
      const fundingAmount = 100;
      const expectedCharge = fundingAmount / 100;

      await adapter.fundCard(testWorkspaceId.toString(), {
        cardId: testCard._id.toString(),
        amount: fundingAmount
      } as any);

      const updatedAccount = await FinancialAccountRepo.getFinancialAccountByWorkspaceIdAndCurrency(
        testWorkspaceId,
        CurrencyEnum.USD
      );

      expect(updatedAccount?.balance).toBe(initialBalance - expectedCharge);
    });

    it('should handle large funding amounts', async () => {
      await FinancialAccountRepo.updateFinancialAccount(testFinancialAccount._id, { balance: 1000000 });

      const mockFundResponse = {
        status: 'success',
        data: {
          id: 'graph-txn-large',
          status: 'successful',
          amount: 500000,
          currency: 'USD'
        }
      };

      (adapter as any).graph = {
        GraphRequests: {
          fundCard: jest.fn().mockResolvedValue(mockFundResponse)
        }
      };

      const initialBalance = 1000000;
      const fundingAmount = 500000;
      const expectedCharge = fundingAmount / 100;

      await adapter.fundCard(testWorkspaceId.toString(), {
        cardId: testCard._id.toString(),
        amount: fundingAmount
      } as any);

      const updatedAccount = await FinancialAccountRepo.getFinancialAccountByWorkspaceIdAndCurrency(
        testWorkspaceId,
        CurrencyEnum.USD
      );

      expect(updatedAccount?.balance).toBe(initialBalance - expectedCharge);
    });

    it('should throw error when card does not exist', async () => {
      await expect(
        adapter.fundCard(testWorkspaceId.toString(), {
          cardId: new mongoose.Types.ObjectId().toString(),
          amount: 10000
        } as any)
      ).rejects.toThrow('Card');
    });

    it('should throw error when financial account does not exist', async () => {
      const nonExistentWorkspaceId = new mongoose.Types.ObjectId();

      await expect(
        adapter.fundCard(nonExistentWorkspaceId.toString(), {
          cardId: testCard._id.toString(),
          amount: 10000
        } as any)
      ).rejects.toThrow('not found');
    });

    it('should throw error when insufficient funds', async () => {
      await FinancialAccountRepo.updateFinancialAccount(testFinancialAccount._id, { balance: 1 });

      await expect(
        adapter.fundCard(testWorkspaceId.toString(), {
          cardId: testCard._id.toString(),
          amount: 100000
        } as any)
      ).rejects.toThrow();
    });

    it('should rollback on Graph API failure', async () => {
      (adapter as any).graph = {
        GraphRequests: {
          fundCard: jest.fn().mockRejectedValue(new Error('Graph API Error'))
        }
      };

      const initialBalance = testFinancialAccount.balance;

      await expect(
        adapter.fundCard(testWorkspaceId.toString(), {
          cardId: testCard._id.toString(),
          amount: 10000
        } as any)
      ).rejects.toThrow('Graph API Error');

      const updatedAccount = await FinancialAccountRepo.getFinancialAccountByWorkspaceIdAndCurrency(
        testWorkspaceId,
        CurrencyEnum.USD
      );

      expect(updatedAccount?.balance).toBe(initialBalance);
    });

    it('should handle unsuccessful Graph funding response', async () => {
      const mockFundResponse = {
        status: 'failed',
        message: 'Funding failed',
        data: null
      };

      (adapter as any).graph = {
        GraphRequests: {
          fundCard: jest.fn().mockResolvedValue(mockFundResponse)
        }
      };

      const initialBalance = testFinancialAccount.balance;

      await expect(
        adapter.fundCard(testWorkspaceId.toString(), {
          cardId: testCard._id.toString(),
          amount: 10000
        } as any)
      ).rejects.toThrow('Graph funding failed');

      const updatedAccount = await FinancialAccountRepo.getFinancialAccountByWorkspaceIdAndCurrency(
        testWorkspaceId,
        CurrencyEnum.USD
      );

      expect(updatedAccount?.balance).toBe(initialBalance);
    });

    it.skip('should not create duplicate transactions on retry', async () => {
      // TODO: Fix implementation - currently deducts from financial account before checking for duplicates
      const mockFundResponse = {
        status: 'success',
        data: {
          id: 'graph-txn-duplicate',
          status: 'successful',
          amount: 10000,
          currency: 'USD'
        }
      };

      (adapter as any).graph = {
        GraphRequests: {
          fundCard: jest.fn().mockResolvedValue(mockFundResponse)
        }
      };

      await adapter.fundCard(testWorkspaceId.toString(), {
        cardId: testCard._id.toString(),
        amount: 10000
      } as any);

      const initialBalanceAfterFirst = (
        await FinancialAccountRepo.getFinancialAccountByWorkspaceIdAndCurrency(testWorkspaceId, CurrencyEnum.USD)
      )?.balance;

      // Second call with same transaction ID should not deduct again
      await adapter.fundCard(testWorkspaceId.toString(), {
        cardId: testCard._id.toString(),
        amount: 10000
      } as any);

      const finalBalance = (
        await FinancialAccountRepo.getFinancialAccountByWorkspaceIdAndCurrency(testWorkspaceId, CurrencyEnum.USD)
      )?.balance;

      expect(finalBalance).toBe(initialBalanceAfterFirst);
    });
  });

  describe('withdrawFromCard - Financial Account Credits', () => {
    it('should increment balance when withdrawing from card', async () => {
      const mockWithdrawResponse = {
        status: 'success',
        data: {
          id: 'graph-withdraw-1',
          status: 'completed',
          amount: 5000,
          currency: 'USD'
        }
      };

      (adapter as any).graph = {
        GraphRequests: {
          withdrawFunds: jest.fn().mockResolvedValue(mockWithdrawResponse)
        }
      };

      const initialBalance = testFinancialAccount.balance;
      const withdrawAmount = 5000;
      const expectedCredit = withdrawAmount / 100;

      await adapter.withdrawFromCard(testWorkspaceId.toString(), {
        cardId: testCard._id.toString(),
        amount: withdrawAmount
      } as any);

      const updatedAccount = await FinancialAccountRepo.getFinancialAccountByWorkspaceIdAndCurrency(
        testWorkspaceId,
        CurrencyEnum.USD
      );

      expect(updatedAccount?.balance).toBe(initialBalance + expectedCredit);
    });

    it('should handle small withdrawal amounts', async () => {
      const mockWithdrawResponse = {
        status: 'success',
        data: {
          id: 'graph-withdraw-small',
          status: 'successful',
          amount: 100,
          currency: 'USD'
        }
      };

      (adapter as any).graph = {
        GraphRequests: {
          withdrawFunds: jest.fn().mockResolvedValue(mockWithdrawResponse)
        }
      };

      const initialBalance = testFinancialAccount.balance;
      const withdrawAmount = 100;
      const expectedCredit = withdrawAmount / 100;

      await adapter.withdrawFromCard(testWorkspaceId.toString(), {
        cardId: testCard._id.toString(),
        amount: withdrawAmount
      } as any);

      const updatedAccount = await FinancialAccountRepo.getFinancialAccountByWorkspaceIdAndCurrency(
        testWorkspaceId,
        CurrencyEnum.USD
      );

      expect(updatedAccount?.balance).toBe(initialBalance + expectedCredit);
    });

    it('should handle large withdrawal amounts', async () => {
      await IntegrationCardRepo.updateIntegrationCard(testCard._id, {
        balance: { current: 500000, available: 500000 }
      });

      const mockWithdrawResponse = {
        status: 'success',
        data: {
          id: 'graph-withdraw-large',
          status: 'completed',
          amount: 500000,
          currency: 'USD'
        }
      };

      (adapter as any).graph = {
        GraphRequests: {
          withdrawFunds: jest.fn().mockResolvedValue(mockWithdrawResponse)
        }
      };

      const initialBalance = testFinancialAccount.balance;
      const withdrawAmount = 500000;
      const expectedCredit = withdrawAmount / 100;

      await adapter.withdrawFromCard(testWorkspaceId.toString(), {
        cardId: testCard._id.toString(),
        amount: withdrawAmount
      } as any);

      const updatedAccount = await FinancialAccountRepo.getFinancialAccountByWorkspaceIdAndCurrency(
        testWorkspaceId,
        CurrencyEnum.USD
      );

      expect(updatedAccount?.balance).toBe(initialBalance + expectedCredit);
    });

    it('should throw error when card does not exist', async () => {
      await expect(
        adapter.withdrawFromCard(testWorkspaceId.toString(), {
          cardId: new mongoose.Types.ObjectId().toString(),
          amount: 5000
        } as any)
      ).rejects.toThrow('Card');
    });

    it('should throw error when financial account does not exist', async () => {
      const nonExistentWorkspaceId = new mongoose.Types.ObjectId();

      await expect(
        adapter.withdrawFromCard(nonExistentWorkspaceId.toString(), {
          cardId: testCard._id.toString(),
          amount: 5000
        } as any)
      ).rejects.toThrow('not found');
    });

    it('should throw error when insufficient card balance', async () => {
      await IntegrationCardRepo.updateIntegrationCard(testCard._id, {
        balance: { current: 100, available: 100 }
      });

      await expect(
        adapter.withdrawFromCard(testWorkspaceId.toString(), {
          cardId: testCard._id.toString(),
          amount: 10000
        } as any)
      ).rejects.toThrow('Insufficient card balance');
    });

    it('should rollback on Graph API failure', async () => {
      (adapter as any).graph = {
        GraphRequests: {
          withdrawFunds: jest.fn().mockRejectedValue(new Error('Graph API Error'))
        }
      };

      const initialBalance = testFinancialAccount.balance;

      await expect(
        adapter.withdrawFromCard(testWorkspaceId.toString(), {
          cardId: testCard._id.toString(),
          amount: 5000
        } as any)
      ).rejects.toThrow('Graph API Error');

      const updatedAccount = await FinancialAccountRepo.getFinancialAccountByWorkspaceIdAndCurrency(
        testWorkspaceId,
        CurrencyEnum.USD
      );

      expect(updatedAccount?.balance).toBe(initialBalance);
    });

    it('should handle unsuccessful Graph withdrawal response', async () => {
      const mockWithdrawResponse = {
        status: 'failed',
        message: 'Withdrawal failed',
        data: { status: 'failed' }
      };

      (adapter as any).graph = {
        GraphRequests: {
          withdrawFunds: jest.fn().mockResolvedValue(mockWithdrawResponse)
        }
      };

      const initialBalance = testFinancialAccount.balance;

      await expect(
        adapter.withdrawFromCard(testWorkspaceId.toString(), {
          cardId: testCard._id.toString(),
          amount: 5000
        } as any)
      ).rejects.toThrow('Graph withdrawal failed');

      const updatedAccount = await FinancialAccountRepo.getFinancialAccountByWorkspaceIdAndCurrency(
        testWorkspaceId,
        CurrencyEnum.USD
      );

      expect(updatedAccount?.balance).toBe(initialBalance);
    });

    it.skip('should not create duplicate transactions on retry', async () => {
      // TODO: Fix implementation - currently credits financial account before checking for duplicates
      const mockWithdrawResponse = {
        status: 'success',
        data: {
          id: 'graph-withdraw-duplicate',
          status: 'completed',
          amount: 5000,
          currency: 'USD'
        }
      };

      (adapter as any).graph = {
        GraphRequests: {
          withdrawFunds: jest.fn().mockResolvedValue(mockWithdrawResponse)
        }
      };

      await adapter.withdrawFromCard(testWorkspaceId.toString(), {
        cardId: testCard._id.toString(),
        amount: 5000
      } as any);

      const balanceAfterFirst = (
        await FinancialAccountRepo.getFinancialAccountByWorkspaceIdAndCurrency(testWorkspaceId, CurrencyEnum.USD)
      )?.balance;

      // Second call with same transaction ID should not credit again
      await adapter.withdrawFromCard(testWorkspaceId.toString(), {
        cardId: testCard._id.toString(),
        amount: 5000
      } as any);

      const finalBalance = (
        await FinancialAccountRepo.getFinancialAccountByWorkspaceIdAndCurrency(testWorkspaceId, CurrencyEnum.USD)
      )?.balance;

      expect(finalBalance).toBe(balanceAfterFirst);
    });
  });

  describe('Data Integrity', () => {
    it('should maintain financial account properties after card funding', async () => {
      const mockFundResponse = {
        status: 'success',
        data: {
          id: 'graph-integrity-fund',
          status: 'successful',
          amount: 1000,
          currency: 'USD'
        }
      };

      (adapter as any).graph = {
        GraphRequests: {
          fundCard: jest.fn().mockResolvedValue(mockFundResponse)
        }
      };

      await adapter.fundCard(testWorkspaceId.toString(), {
        cardId: testCard._id.toString(),
        amount: 1000
      } as any);

      const updatedAccount = await FinancialAccountRepo.getFinancialAccountByWorkspaceIdAndCurrency(
        testWorkspaceId,
        CurrencyEnum.USD
      );

      expect(updatedAccount?.currency).toBe(CurrencyEnum.USD);
      expect(updatedAccount?.status).toBe('active');
      expect(updatedAccount?.workspaceId.toString()).toBe(testWorkspaceId.toString());
    });

    it('should maintain financial account properties after card withdrawal', async () => {
      const mockWithdrawResponse = {
        status: 'success',
        data: {
          id: 'graph-integrity-withdraw',
          status: 'completed',
          amount: 1000,
          currency: 'USD'
        }
      };

      (adapter as any).graph = {
        GraphRequests: {
          withdrawFunds: jest.fn().mockResolvedValue(mockWithdrawResponse)
        }
      };

      await adapter.withdrawFromCard(testWorkspaceId.toString(), {
        cardId: testCard._id.toString(),
        amount: 1000
      } as any);

      const updatedAccount = await FinancialAccountRepo.getFinancialAccountByWorkspaceIdAndCurrency(
        testWorkspaceId,
        CurrencyEnum.USD
      );

      expect(updatedAccount?.currency).toBe(CurrencyEnum.USD);
      expect(updatedAccount?.status).toBe('active');
      expect(updatedAccount?.workspaceId.toString()).toBe(testWorkspaceId.toString());
    });
  });

  describe('createPayout - Financial Account Deductions', () => {
    let testPayoutDestination: any;

    beforeEach(async () => {
      // Import the repository at runtime to avoid circular dependencies
      const IntegrationPayoutDestinationRepo = require('../../../database/repositories/integrations/payout-destination');

      testPayoutDestination = await IntegrationPayoutDestinationRepo.createIntegrationPayoutDestination({
        workspaceId: testWorkspaceId,
        integrationUserId: testIntegrationUser._id,
        integrationAccountId: testBankAccount._id,
        provider: IntegrationProvider.Graph,
        providerDestinationId: 'graph-dest-123',
        currency: 'USD',
        country: 'NG',
        accountNumber: '1234567890',
        bankName: 'Test Bank',
        destinationType: PayoutDestinationType.NIP,
        accountName: 'Test Account',
        environment: 'production',
        raw: {}
      });
    });

    it('should deduct payout amount plus charge for USD payout', async () => {
      const mockPayoutResponse = {
        status: 'success',
        data: {
          payout: {
            id: 'payout-123',
            amount: 10000,
            currency: 'USD',
            status: 'pending',
            destination_id: 'graph-dest-123',
            fee: 0,
            description: 'Test payout'
          },
          transaction: {
            id: 'txn-123',
            type: 'payout',
            amount: 10000,
            currency: 'USD',
            status: 'pending',
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          }
        }
      };

      (adapter as any).graph = {
        GraphRequests: {
          createPayout: jest.fn().mockResolvedValue(mockPayoutResponse)
        }
      };

      const initialBalance = testFinancialAccount.balance;
      const payoutAmount = 10000; // in cents
      const expectedCharge = Math.floor(payoutAmount / 100 + Number(config.charges.payoutCharge)) / 100;

      await adapter.createPayout(testWorkspaceId.toString(), testIntegrationUser._id.toString(), {
        destinationId: testPayoutDestination._id.toString(),
        amount: payoutAmount,
        currency: 'USD'
      } as any);

      const updatedAccount = await FinancialAccountRepo.getFinancialAccountByWorkspaceIdAndCurrency(
        testWorkspaceId,
        CurrencyEnum.USD
      );

      expect(updatedAccount?.balance).toBe(initialBalance - expectedCharge);
    });

    it('should deduct payout amount plus charge for NGN payout', async () => {
      // Update destination to NGN
      const IntegrationPayoutDestinationRepo = require('../../../database/repositories/integrations/payout-destination');
      await IntegrationPayoutDestinationRepo.updateIntegrationPayoutDestination(testPayoutDestination._id, {
        currency: 'NGN'
      });

      const mockPayoutResponse = {
        status: 'success',
        data: {
          payout: {
            id: 'payout-ngn-123',
            amount: 500000,
            currency: 'NGN',
            status: 'pending',
            destination_id: 'graph-dest-123',
            fee: 0,
            description: 'Test NGN payout'
          },
          transaction: {
            id: 'txn-ngn-123',
            type: 'payout',
            amount: 500000,
            currency: 'NGN',
            status: 'pending',
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          }
        }
      };

      // Mock currency conversion to return a charge amount in USD cents
      (convertCurrency as jest.Mock).mockResolvedValue(100);

      (adapter as any).graph = {
        GraphRequests: {
          createPayout: jest.fn().mockResolvedValue(mockPayoutResponse)
        }
      };

      const initialBalance = testFinancialAccount.balance;
      const payoutAmount = 500000; // in kobo
      const expectedChargeInUsdCents = 100; // This matches the mocked convertCurrency return value

      // Since this involves currency conversion, we'll just verify it runs successfully
      const result = await adapter.createPayout(testWorkspaceId.toString(), testIntegrationUser._id.toString(), {
        destinationId: testPayoutDestination._id.toString(),
        amount: payoutAmount,
        currency: 'NGN'
      } as any);

      expect(result.unifiedPayout).toBeDefined();
      expect(result.transaction).toBeDefined();
      const updatedAccount = await FinancialAccountRepo.getFinancialAccountByWorkspaceIdAndCurrency(
        testWorkspaceId,
        CurrencyEnum.USD
      );
      expect(updatedAccount?.balance).toBe(initialBalance - expectedChargeInUsdCents);
    });

    it('should handle small payout amounts', async () => {
      const mockPayoutResponse = {
        status: 'success',
        data: {
          payout: {
            id: 'payout-small-123',
            amount: 100,
            currency: 'USD',
            status: 'pending',
            destination_id: 'graph-dest-123',
            fee: 0,
            description: 'Small payout'
          },
          transaction: {
            id: 'txn-small-123',
            type: 'payout',
            amount: 100,
            currency: 'USD',
            status: 'pending',
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          }
        }
      };

      (adapter as any).graph = {
        GraphRequests: {
          createPayout: jest.fn().mockResolvedValue(mockPayoutResponse)
        }
      };

      const initialBalance = testFinancialAccount.balance;
      const payoutAmount = 100;
      const expectedCharge = Math.floor(payoutAmount / 100 + Number(config.charges.payoutCharge)) / 100;

      await adapter.createPayout(testWorkspaceId.toString(), testIntegrationUser._id.toString(), {
        destinationId: testPayoutDestination._id.toString(),
        amount: payoutAmount,
        currency: 'USD'
      } as any);

      const updatedAccount = await FinancialAccountRepo.getFinancialAccountByWorkspaceIdAndCurrency(
        testWorkspaceId,
        CurrencyEnum.USD
      );

      expect(updatedAccount?.balance).toBe(initialBalance - expectedCharge);
    });

    it('should handle large payout amounts', async () => {
      // Update financial account to have enough balance
      await FinancialAccountRepo.updateFinancialAccount(testFinancialAccount._id, { balance: 1000000 });

      const mockPayoutResponse = {
        status: 'success',
        data: {
          payout: {
            id: 'payout-large-123',
            amount: 500000,
            currency: 'USD',
            status: 'pending',
            destination_id: 'graph-dest-123',
            fee: 0,
            description: 'Large payout'
          },
          transaction: {
            id: 'txn-large-123',
            type: 'payout',
            amount: 500000,
            currency: 'USD',
            status: 'pending',
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          }
        }
      };

      (adapter as any).graph = {
        GraphRequests: {
          createPayout: jest.fn().mockResolvedValue(mockPayoutResponse)
        }
      };

      const initialBalance = 1000000;
      const payoutAmount = 500000;
      const expectedCharge = Math.floor(payoutAmount / 100 + Number(config.charges.payoutCharge)) / 100;

      await adapter.createPayout(testWorkspaceId.toString(), testIntegrationUser._id.toString(), {
        destinationId: testPayoutDestination._id.toString(),
        amount: payoutAmount,
        currency: 'USD'
      } as any);

      const updatedAccount = await FinancialAccountRepo.getFinancialAccountByWorkspaceIdAndCurrency(
        testWorkspaceId,
        CurrencyEnum.USD
      );

      expect(updatedAccount?.balance).toBe(initialBalance - expectedCharge);
    });

    it('should throw error when payout destination does not exist', async () => {
      const nonExistentDestinationId = new mongoose.Types.ObjectId();

      await expect(
        adapter.createPayout(testWorkspaceId.toString(), testIntegrationUser._id.toString(), {
          destinationId: nonExistentDestinationId.toString(),
          amount: 10000,
          currency: 'USD'
        } as any)
      ).rejects.toThrow('not found');
    });

    it('should throw error when financial account does not exist', async () => {
      const nonExistentWorkspaceId = new mongoose.Types.ObjectId();

      // Create a payout destination for the non-existent workspace
      const IntegrationPayoutDestinationRepo = require('../../../database/repositories/integrations/payout-destination');
      const tempDestination = await IntegrationPayoutDestinationRepo.createIntegrationPayoutDestination({
        workspaceId: nonExistentWorkspaceId,
        integrationUserId: testIntegrationUser._id,
        integrationAccountId: testBankAccount._id,
        provider: IntegrationProvider.Graph,
        providerDestinationId: 'graph-dest-temp',
        currency: 'USD',
        country: 'US',
        destinationType: PayoutDestinationType.SWIFT,
        accountNumber: '1234567890',
        bankName: 'Test Bank',
        accountName: 'Test Account',
        environment: 'production',
        raw: {}
      });

      await expect(
        adapter.createPayout(nonExistentWorkspaceId.toString(), testIntegrationUser._id.toString(), {
          destinationId: tempDestination._id.toString(),
          amount: 10000,
          currency: 'USD'
        } as any)
      ).rejects.toThrow('Financial account not found');
    });

    it('should throw error when insufficient funds', async () => {
      // Set balance to a low amount
      await FinancialAccountRepo.updateFinancialAccount(testFinancialAccount._id, { balance: 1 });

      await expect(
        adapter.createPayout(testWorkspaceId.toString(), testIntegrationUser._id.toString(), {
          destinationId: testPayoutDestination._id.toString(),
          amount: 100000,
          currency: 'USD'
        } as any)
      ).rejects.toThrow('Insufficient funds');
    });

    it('should rollback on Graph API failure', async () => {
      (adapter as any).graph = {
        GraphRequests: {
          createPayout: jest.fn().mockRejectedValue(new Error('Graph API Error'))
        }
      };

      const initialBalance = testFinancialAccount.balance;

      await expect(
        adapter.createPayout(testWorkspaceId.toString(), testIntegrationUser._id.toString(), {
          destinationId: testPayoutDestination._id.toString(),
          amount: 10000,
          currency: 'USD'
        } as any)
      ).rejects.toThrow();

      const updatedAccount = await FinancialAccountRepo.getFinancialAccountByWorkspaceIdAndCurrency(
        testWorkspaceId,
        CurrencyEnum.USD
      );

      expect(updatedAccount?.balance).toBe(initialBalance);
    });

    it('should return unified payout and transaction on success', async () => {
      const mockPayoutResponse = {
        status: 'success',
        data: {
          payout: {
            id: 'payout-unified-123',
            amount: 10000,
            currency: 'USD',
            status: 'pending',
            destination_id: 'graph-dest-123',
            fee: 0,
            description: 'Unified payout test',
            created_at: new Date().toISOString()
          },
          transaction: {
            id: 'txn-unified-123',
            type: 'payout',
            amount: 10000,
            currency: 'USD',
            status: 'pending',
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          }
        }
      };

      (adapter as any).graph = {
        GraphRequests: {
          createPayout: jest.fn().mockResolvedValue(mockPayoutResponse)
        }
      };

      const result = await adapter.createPayout(testWorkspaceId.toString(), testIntegrationUser._id.toString(), {
        destinationId: testPayoutDestination._id.toString(),
        amount: 10000,
        currency: 'USD'
      } as any);

      expect(result.unifiedPayout).toBeDefined();
      expect(result.transaction).toBeDefined();
      expect(result.unifiedPayout.id).toBeDefined();
      expect(result.transaction.id).toBeDefined();
    });

    it('should test EUR currency payout', async () => {
      // Update destination to EUR
      const IntegrationPayoutDestinationRepo = require('../../../database/repositories/integrations/payout-destination');
      await IntegrationPayoutDestinationRepo.updateIntegrationPayoutDestination(testPayoutDestination._id, {
        currency: 'EUR'
      });

      const mockPayoutResponse = {
        status: 'success',
        data: {
          payout: {
            id: 'payout-eur-123',
            amount: 10000,
            currency: 'EUR',
            status: 'pending',
            destination_id: 'graph-dest-123',
            fee: 0,
            description: 'EUR payout test'
          },
          transaction: {
            id: 'txn-eur-123',
            type: 'payout',
            amount: 10000,
            currency: 'EUR',
            status: 'pending',
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          }
        }
      };

      (adapter as any).graph = {
        GraphRequests: {
          createPayout: jest.fn().mockResolvedValue(mockPayoutResponse)
        }
      };

      const result = await adapter.createPayout(testWorkspaceId.toString(), testIntegrationUser._id.toString(), {
        destinationId: testPayoutDestination._id.toString(),
        amount: 10000,
        currency: 'EUR'
      } as any);

      expect(result.unifiedPayout).toBeDefined();
      expect(result.transaction).toBeDefined();
    });

    it('should test GBP currency payout', async () => {
      // Update destination to GBP
      const IntegrationPayoutDestinationRepo = require('../../../database/repositories/integrations/payout-destination');
      await IntegrationPayoutDestinationRepo.updateIntegrationPayoutDestination(testPayoutDestination._id, {
        currency: 'GBP'
      });

      const mockPayoutResponse = {
        status: 'success',
        data: {
          payout: {
            id: 'payout-gbp-123',
            amount: 10000,
            currency: 'GBP',
            status: 'pending',
            destination_id: 'graph-dest-123',
            fee: 0,
            description: 'GBP payout test'
          },
          transaction: {
            id: 'txn-gbp-123',
            type: 'payout',
            amount: 10000,
            currency: 'GBP',
            status: 'pending',
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          }
        }
      };

      (adapter as any).graph = {
        GraphRequests: {
          createPayout: jest.fn().mockResolvedValue(mockPayoutResponse)
        }
      };

      const result = await adapter.createPayout(testWorkspaceId.toString(), testIntegrationUser._id.toString(), {
        destinationId: testPayoutDestination._id.toString(),
        amount: 10000,
        currency: 'GBP'
      } as any);

      expect(result.unifiedPayout).toBeDefined();
      expect(result.transaction).toBeDefined();
    });
  });
});
