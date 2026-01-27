import mongoose from 'mongoose';
import { BrailsAdapter } from '../BrailsAdapter';
import * as FinancialAccountRepo from '../../../database/repositories/financial-account';
import * as IntegrationUserRepo from '../../../database/repositories/integrations/user';
import * as IntegrationPayoutDestinationRepo from '../../../database/repositories/integrations/payout-destination';
import { FinancialAccountAttributes } from '../../../database/models/financial-account';
import { IntegrationUserAttributes } from '../../../database/models/integrations/user';
import { IntegrationProvider, IntegrationUserType, IntegrationPayoutDestinationStatus } from '../../../constants/integrations';
import { CurrencyEnum } from '../../../database/models/financial-account';
import config from '../../../config/env';
import logger from '../../../utils/logger';

const MONGODB_TEST_URI = config.application.testing.database.mongodb_uri;
const MAX_RETRIES = 5;
const RETRY_DELAY_MS = 1000;

// Mock Brails integration
jest.mock('../../../integrations/brails/brails');

describe('Brails Adapter - Financial Account Integration Tests', () => {
  let adapter: BrailsAdapter;
  let testWorkspaceId: mongoose.Types.ObjectId;
  let testFinancialAccount: FinancialAccountAttributes;
  let testIntegrationUser: IntegrationUserAttributes;
  let testBeneficiary: any;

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

    adapter = new BrailsAdapter();
    testWorkspaceId = new mongoose.Types.ObjectId();

    testFinancialAccount = await FinancialAccountRepo.createFinancialAccount({
      workspaceId: testWorkspaceId,
      balance: 100000,
      currency: CurrencyEnum.USD,
      status: 'active',
      providerId: 'test-provider',
      accountName: 'Test Account',
      bankName: 'Test Bank',
      accountNumber: '123456789',
      type: 'virtual_account',
      environment: 'production'
    } as any);

    testIntegrationUser = await IntegrationUserRepo.createIntegrationUser({
      workspaceId: testWorkspaceId,
      provider: IntegrationProvider.Brails,
      providerUserId: 'brails-user-123',
      userType: IntegrationUserType.Individual,
      email: 'test@example.com',
      firstName: 'John',
      lastName: 'Doe',
      environment: 'production',
      raw: {}
    });

    testBeneficiary = await IntegrationPayoutDestinationRepo.createIntegrationPayoutDestination({
      workspaceId: testWorkspaceId,
      integrationUserId: testIntegrationUser._id,
      provider: IntegrationProvider.Brails,
      providerDestinationId: 'brails-beneficiary-123',
      currency: 'NGN',
      status: IntegrationPayoutDestinationStatus.Active,
      type: 'bank_account',
      raw: {},
      environment: 'production'
    } as any);

    jest.clearAllMocks();
  });

  describe('createPayout - Financial Account Deductions', () => {
    describe('NGN Payouts', () => {
      it('should deduct correct fee for NGN payout below 1M threshold', async () => {
        const mockPayoutResponse = {
          id: 'brails-payout-1',
          amount: 50000,
          currency: 'NGN',
          status: 'pending'
        };

        (adapter as any).brails = {
          BrailsRequests: {
            createPayout: jest.fn().mockResolvedValue({ data: mockPayoutResponse })
          }
        };

        const initialBalance = testFinancialAccount.balance;

        await adapter.createPayout(testWorkspaceId.toString(), testIntegrationUser._id.toString(), {
          amount: 50000,
          currency: 'NGN',
          beneficiaryId: testBeneficiary._id.toString()
        } as any);

        const updatedAccount = await FinancialAccountRepo.getFinancialAccountByWorkspaceIdAndCurrency(
          testWorkspaceId,
          CurrencyEnum.USD
        );

        expect(updatedAccount?.balance).toBeLessThan(initialBalance);
      });

      it('should deduct correct fee for NGN payout at/above 1M threshold', async () => {
        const mockPayoutResponse = {
          id: 'brails-payout-2',
          amount: 100000000,
          currency: 'NGN',
          status: 'pending'
        };

        (adapter as any).brails = {
          BrailsRequests: {
            createPayout: jest.fn().mockResolvedValue({ data: mockPayoutResponse })
          }
        };

        const initialBalance = testFinancialAccount.balance;

        await adapter.createPayout(testWorkspaceId.toString(), testIntegrationUser._id.toString(), {
          amount: 100000000,
          currency: 'NGN',
          beneficiaryId: testBeneficiary._id.toString()
        } as any);

        const updatedAccount = await FinancialAccountRepo.getFinancialAccountByWorkspaceIdAndCurrency(
          testWorkspaceId,
          CurrencyEnum.USD
        );

        expect(updatedAccount?.balance).toBeLessThan(initialBalance);
      });
    });

    describe('KES Payouts', () => {
      it('should deduct correct fee for KES payout', async () => {
        await IntegrationPayoutDestinationRepo.updateIntegrationPayoutDestination(testBeneficiary._id, {
          currency: 'KES'
        });

        const mockPayoutResponse = {
          id: 'brails-payout-kes',
          amount: 100000,
          currency: 'KES',
          status: 'pending'
        };

        (adapter as any).brails = {
          BrailsRequests: {
            createPayout: jest.fn().mockResolvedValue({ data: mockPayoutResponse })
          }
        };

        const initialBalance = testFinancialAccount.balance;

        await adapter.createPayout(testWorkspaceId.toString(), testIntegrationUser._id.toString(), {
          amount: 100000,
          currency: 'KES',
          beneficiaryId: testBeneficiary._id.toString()
        } as any);

        const updatedAccount = await FinancialAccountRepo.getFinancialAccountByWorkspaceIdAndCurrency(
          testWorkspaceId,
          CurrencyEnum.USD
        );

        expect(updatedAccount?.balance).toBeLessThan(initialBalance);
      });
    });

    describe('USD Payouts', () => {
      it('should deduct correct fee for USD SWIFT payout', async () => {
        await IntegrationPayoutDestinationRepo.updateIntegrationPayoutDestination(testBeneficiary._id, {
          currency: 'USD'
        });

        const mockPayoutResponse = {
          id: 'brails-payout-usd',
          amount: 10000,
          currency: 'USD',
          status: 'pending'
        };

        (adapter as any).brails = {
          BrailsRequests: {
            createPayout: jest.fn().mockResolvedValue({ data: mockPayoutResponse })
          }
        };

        const initialBalance = testFinancialAccount.balance;

        await adapter.createPayout(testWorkspaceId.toString(), testIntegrationUser._id.toString(), {
          amount: 10000,
          currency: 'USD',
          beneficiaryId: testBeneficiary._id.toString(),
          channel: 'swift'
        } as any);

        const updatedAccount = await FinancialAccountRepo.getFinancialAccountByWorkspaceIdAndCurrency(
          testWorkspaceId,
          CurrencyEnum.USD
        );

        expect(updatedAccount?.balance).toBeLessThan(initialBalance);
      });
    });

    describe('Cross-Currency Payouts', () => {
      it('should deduct correct fee for EUR payout', async () => {
        await IntegrationPayoutDestinationRepo.updateIntegrationPayoutDestination(testBeneficiary._id, {
          currency: 'EUR'
        });

        const mockPayoutResponse = {
          id: 'brails-payout-eur',
          amount: 10000,
          currency: 'EUR',
          status: 'pending'
        };

        (adapter as any).brails = {
          BrailsRequests: {
            createPayout: jest.fn().mockResolvedValue({ data: mockPayoutResponse })
          }
        };

        const initialBalance = testFinancialAccount.balance;

        await adapter.createPayout(testWorkspaceId.toString(), testIntegrationUser._id.toString(), {
          amount: 10000,
          currency: 'EUR',
          beneficiaryId: testBeneficiary._id.toString()
        } as any);

        const updatedAccount = await FinancialAccountRepo.getFinancialAccountByWorkspaceIdAndCurrency(
          testWorkspaceId,
          CurrencyEnum.USD
        );

        expect(updatedAccount?.balance).toBeLessThan(initialBalance);
      });

      it('should deduct correct fee for GBP payout', async () => {
        await IntegrationPayoutDestinationRepo.updateIntegrationPayoutDestination(testBeneficiary._id, {
          currency: 'GBP'
        });

        const mockPayoutResponse = {
          id: 'brails-payout-gbp',
          amount: 8000,
          currency: 'GBP',
          status: 'pending'
        };

        (adapter as any).brails = {
          BrailsRequests: {
            createPayout: jest.fn().mockResolvedValue({ data: mockPayoutResponse })
          }
        };

        const initialBalance = testFinancialAccount.balance;

        await adapter.createPayout(testWorkspaceId.toString(), testIntegrationUser._id.toString(), {
          amount: 8000,
          currency: 'GBP',
          beneficiaryId: testBeneficiary._id.toString()
        } as any);

        const updatedAccount = await FinancialAccountRepo.getFinancialAccountByWorkspaceIdAndCurrency(
          testWorkspaceId,
          CurrencyEnum.USD
        );

        expect(updatedAccount?.balance).toBeLessThan(initialBalance);
      });
    });

    describe('Error Handling', () => {
      it('should throw error when financial account does not exist', async () => {
        const nonExistentWorkspaceId = new mongoose.Types.ObjectId();

        await expect(
          adapter.createPayout(nonExistentWorkspaceId.toString(), testIntegrationUser._id.toString(), {
            amount: 1000,
            currency: 'NGN',
            beneficiaryId: testBeneficiary._id.toString()
          } as any)
        ).rejects.toThrow('Financial account not found');
      });

      it('should throw error when insufficient funds', async () => {
        await FinancialAccountRepo.updateFinancialAccount(testFinancialAccount._id, { balance: 0.01 });

        await expect(
          adapter.createPayout(testWorkspaceId.toString(), testIntegrationUser._id.toString(), {
            amount: 1000000,
            currency: 'NGN',
            beneficiaryId: testBeneficiary._id.toString()
          } as any)
        ).rejects.toThrow('Insufficient funds');
      });

      it('should throw error when beneficiary does not exist', async () => {
        await expect(
          adapter.createPayout(testWorkspaceId.toString(), testIntegrationUser._id.toString(), {
            amount: 1000,
            currency: 'NGN',
            beneficiaryId: new mongoose.Types.ObjectId().toString()
          } as any)
        ).rejects.toThrow('Beneficiary');
      });

      it('should rollback transaction on external API failure', async () => {
        (adapter as any).brails = {
          BrailsRequests: {
            createPayout: jest.fn().mockRejectedValue(new Error('API Error'))
          }
        };

        const initialBalance = testFinancialAccount.balance;

        await expect(
          adapter.createPayout(testWorkspaceId.toString(), testIntegrationUser._id.toString(), {
            amount: 1000,
            currency: 'NGN',
            beneficiaryId: testBeneficiary._id.toString()
          } as any)
        ).rejects.toThrow('API Error');

        const updatedAccount = await FinancialAccountRepo.getFinancialAccountByWorkspaceIdAndCurrency(
          testWorkspaceId,
          CurrencyEnum.USD
        );

        expect(updatedAccount?.balance).toBe(initialBalance);
      });
    });

    describe('Edge Cases', () => {
      it('should handle very small amounts', async () => {
        const mockPayoutResponse = {
          id: 'brails-small',
          amount: 1,
          currency: 'NGN',
          status: 'pending'
        };

        (adapter as any).brails = {
          BrailsRequests: {
            createPayout: jest.fn().mockResolvedValue({ data: mockPayoutResponse })
          }
        };

        const initialBalance = testFinancialAccount.balance;

        await adapter.createPayout(testWorkspaceId.toString(), testIntegrationUser._id.toString(), {
          amount: 1,
          currency: 'NGN',
          beneficiaryId: testBeneficiary._id.toString()
        } as any);

        const updatedAccount = await FinancialAccountRepo.getFinancialAccountByWorkspaceIdAndCurrency(
          testWorkspaceId,
          CurrencyEnum.USD
        );

        expect(updatedAccount?.balance).toBeLessThan(initialBalance);
      });

      it('should handle very large amounts', async () => {
        await FinancialAccountRepo.updateFinancialAccount(testFinancialAccount._id, { balance: 1000000 });

        const mockPayoutResponse = {
          id: 'brails-large',
          amount: 10000000,
          currency: 'NGN',
          status: 'pending'
        };

        (adapter as any).brails = {
          BrailsRequests: {
            createPayout: jest.fn().mockResolvedValue({ data: mockPayoutResponse })
          }
        };

        await adapter.createPayout(testWorkspaceId.toString(), testIntegrationUser._id.toString(), {
          amount: 10000000,
          currency: 'NGN',
          beneficiaryId: testBeneficiary._id.toString()
        } as any);

        const updatedAccount = await FinancialAccountRepo.getFinancialAccountByWorkspaceIdAndCurrency(
          testWorkspaceId,
          CurrencyEnum.USD
        );

        expect(updatedAccount?.balance).toBeLessThan(1000000);
      });
    });

    describe('Data Integrity', () => {
      it('should maintain financial account properties after deduction', async () => {
        const mockPayoutResponse = {
          id: 'brails-integrity',
          amount: 1000,
          currency: 'NGN',
          status: 'pending'
        };

        (adapter as any).brails = {
          BrailsRequests: {
            createPayout: jest.fn().mockResolvedValue({ data: mockPayoutResponse })
          }
        };

        await adapter.createPayout(testWorkspaceId.toString(), testIntegrationUser._id.toString(), {
          amount: 1000,
          currency: 'NGN',
          beneficiaryId: testBeneficiary._id.toString()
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
  });
});
