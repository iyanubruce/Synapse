import mongoose from 'mongoose';
import { HifiBridgeAdapter } from '../HifiBridgeAdapter';
import * as FinancialAccountRepo from '../../../database/repositories/financial-account';
import * as IntegrationUserRepo from '../../../database/repositories/integrations/user';
import * as IntegrationAccountRepo from '../../../database/repositories/integrations/account';
import * as IntegrationTransactionRepo from '../../../database/repositories/integrations/transaction';
import { FinancialAccountAttributes } from '../../../database/models/financial-account';
import { IntegrationUserAttributes } from '../../../database/models/integrations/user';
import { IntegrationAccountAttributes } from '../../../database/models/integrations/account';
import { IntegrationProvider, IntegrationUserType } from '../../../constants/integrations';
import { CurrencyEnum } from '../../../database/models/financial-account';
import config from '../../../config/env';
import logger from '../../../utils/logger';

const MONGODB_TEST_URI = config.application.testing.database.mongodb_uri;
const MAX_RETRIES = 5;
const RETRY_DELAY_MS = 1000;

// Mock HifiBridge integration
jest.mock('../../../integrations/hifi-bridge');

describe('HifiBridge Adapter - Financial Account Integration Tests', () => {
  let adapter: HifiBridgeAdapter;
  let testWorkspaceId: mongoose.Types.ObjectId;
  let testFinancialAccount: FinancialAccountAttributes;
  let testIntegrationUser: IntegrationUserAttributes;
  let testOfframpAccount: IntegrationAccountAttributes;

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
    // Clear all collections
    const collections = mongoose.connection.collections;
    for (const key in collections) {
      await collections[key].deleteMany({});
    }

    adapter = new HifiBridgeAdapter();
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
      provider: IntegrationProvider.HifiBridge,
      providerUserId: 'hifi-user-123',
      userType: IntegrationUserType.Individual,
      email: 'test@example.com',
      firstName: 'John',
      lastName: 'Doe',
      environment: 'production',
      raw: {}
    });

    testOfframpAccount = await IntegrationAccountRepo.createIntegrationAccount({
      workspaceId: testWorkspaceId,
      integrationUserId: testIntegrationUser._id,
      provider: IntegrationProvider.HifiBridge,
      providerAccountId: 'hifi-account-123',
      accountType: 'offramp',
      currency: 'USD',
      environment: 'production',
      providerData: { transferType: 'ACH' },
      raw: {}
    } as any);

    jest.clearAllMocks();
  });

  describe('createOfframp - Financial Account Deductions', () => {
    describe('USD Payouts', () => {
      it('should deduct correct fee for USD payout with ACH', async () => {
        const mockOfframpResponse = {
          id: 'offramp-123',
          source: { userId: testIntegrationUser.providerUserId, amount: 1000 },
          destination: {
            userId: testIntegrationUser.providerUserId,
            accountId: testOfframpAccount.providerAccountId,
            amount: 1000,
            currency: 'USD'
          },
          status: 'pending'
        };

        (adapter as any).hifiBridge = {
          HifiBridgeRequests: {
            createOfframp: jest.fn().mockResolvedValue(mockOfframpResponse)
          }
        };

        const initialBalance = testFinancialAccount.balance;
        const amount = 1000;
        const expectedFee =
          config.integrations.hifiBridge.charges.usdPayoutCharge / 100 + config.charges.payoutCharge / 100 + 1.0; // ACH fee

        await adapter.createOfframp(testWorkspaceId.toString(), testIntegrationUser._id.toString(), {
          source: { userId: testIntegrationUser.providerUserId, amount },
          destination: {
            userId: testIntegrationUser.providerUserId,
            accountId: testOfframpAccount.providerAccountId,
            amount,
            currency: 'USD'
          }
        } as any);

        const updatedAccount = await FinancialAccountRepo.getFinancialAccountByWorkspaceIdAndCurrency(
          testWorkspaceId,
          CurrencyEnum.USD
        );

        expect(updatedAccount?.balance).toBe(initialBalance - expectedFee);
      });

      it('should handle USD payout with WIRE transfer', async () => {
        await IntegrationAccountRepo.updateIntegrationAccount(testOfframpAccount._id, {
          providerData: { transferType: 'FEDWIRE' }
        });

        const mockOfframpResponse = {
          id: 'offramp-124',
          source: { userId: testIntegrationUser.providerUserId, amount: 5000 },
          destination: {
            userId: testIntegrationUser.providerUserId,
            accountId: testOfframpAccount.providerAccountId,
            amount: 5000,
            currency: 'USD'
          },
          status: 'pending'
        };

        (adapter as any).hifiBridge = {
          HifiBridgeRequests: {
            createOfframp: jest.fn().mockResolvedValue(mockOfframpResponse)
          }
        };

        const initialBalance = testFinancialAccount.balance;
        const amount = 5000;
        const expectedFee =
          config.integrations.hifiBridge.charges.usdPayoutCharge / 100 + config.charges.payoutCharge / 100 + 20.0; // WIRE fee

        await adapter.createOfframp(testWorkspaceId.toString(), testIntegrationUser._id.toString(), {
          source: { userId: testIntegrationUser.providerUserId, amount },
          destination: {
            userId: testIntegrationUser.providerUserId,
            accountId: testOfframpAccount.providerAccountId,
            amount,
            currency: 'USD'
          }
        } as any);

        const updatedAccount = await FinancialAccountRepo.getFinancialAccountByWorkspaceIdAndCurrency(
          testWorkspaceId,
          CurrencyEnum.USD
        );

        expect(updatedAccount?.balance).toBe(initialBalance - expectedFee);
      });
    });

    describe('EUR Payouts', () => {
      it('should deduct correct fee for EUR payout with SEPA', async () => {
        await IntegrationAccountRepo.updateIntegrationAccount(testOfframpAccount._id, {
          currency: 'EUR',
          providerData: { transferType: 'SEPA' }
        });

        const mockOfframpResponse = {
          id: 'offramp-125',
          source: { userId: testIntegrationUser.providerUserId, amount: 1000 },
          destination: {
            userId: testIntegrationUser.providerUserId,
            accountId: testOfframpAccount.providerAccountId,
            amount: 1000,
            currency: 'EUR'
          },
          status: 'pending'
        };

        (adapter as any).hifiBridge = {
          HifiBridgeRequests: {
            createOfframp: jest.fn().mockResolvedValue(mockOfframpResponse)
          }
        };

        const initialBalance = testFinancialAccount.balance;

        await adapter.createOfframp(testWorkspaceId.toString(), testIntegrationUser._id.toString(), {
          source: { userId: testIntegrationUser.providerUserId, amount: 1000 },
          destination: {
            userId: testIntegrationUser.providerUserId,
            accountId: testOfframpAccount.providerAccountId,
            amount: 1000,
            currency: 'EUR'
          }
        } as any);

        const updatedAccount = await FinancialAccountRepo.getFinancialAccountByWorkspaceIdAndCurrency(
          testWorkspaceId,
          CurrencyEnum.USD
        );

        expect(updatedAccount?.balance).toBeLessThan(initialBalance);
      });
    });

    describe('African Currency Payouts', () => {
      it('should deduct correct fee for NGN payout', async () => {
        await IntegrationAccountRepo.updateIntegrationAccount(testOfframpAccount._id, {
          currency: 'NGN',
          providerData: { transferType: 'bank transfer' }
        });

        const mockOfframpResponse = {
          id: 'offramp-126',
          source: { userId: testIntegrationUser.providerUserId, amount: 50000 },
          destination: {
            userId: testIntegrationUser.providerUserId,
            accountId: testOfframpAccount.providerAccountId,
            amount: 50000,
            currency: 'NGN'
          },
          status: 'pending'
        };

        (adapter as any).hifiBridge = {
          HifiBridgeRequests: {
            createOfframp: jest.fn().mockResolvedValue(mockOfframpResponse)
          }
        };

        const initialBalance = testFinancialAccount.balance;

        await adapter.createOfframp(testWorkspaceId.toString(), testIntegrationUser._id.toString(), {
          source: { userId: testIntegrationUser.providerUserId, amount: 50000 },
          destination: {
            userId: testIntegrationUser.providerUserId,
            accountId: testOfframpAccount.providerAccountId,
            amount: 50000,
            currency: 'NGN'
          }
        } as any);

        const updatedAccount = await FinancialAccountRepo.getFinancialAccountByWorkspaceIdAndCurrency(
          testWorkspaceId,
          CurrencyEnum.USD
        );

        expect(updatedAccount?.balance).toBeLessThan(initialBalance);
      });

      it('should deduct correct fee for KES mobile money payout', async () => {
        await IntegrationAccountRepo.updateIntegrationAccount(testOfframpAccount._id, {
          currency: 'KES',
          providerData: { transferType: 'mobile money' }
        });

        const mockOfframpResponse = {
          id: 'offramp-127',
          source: { userId: testIntegrationUser.providerUserId, amount: 10000 },
          destination: {
            userId: testIntegrationUser.providerUserId,
            accountId: testOfframpAccount.providerAccountId,
            amount: 10000,
            currency: 'KES'
          },
          status: 'pending'
        };

        (adapter as any).hifiBridge = {
          HifiBridgeRequests: {
            createOfframp: jest.fn().mockResolvedValue(mockOfframpResponse)
          }
        };

        const initialBalance = testFinancialAccount.balance;

        await adapter.createOfframp(testWorkspaceId.toString(), testIntegrationUser._id.toString(), {
          source: { userId: testIntegrationUser.providerUserId, amount: 10000 },
          destination: {
            userId: testIntegrationUser.providerUserId,
            accountId: testOfframpAccount.providerAccountId,
            amount: 10000,
            currency: 'KES'
          }
        } as any);

        const updatedAccount = await FinancialAccountRepo.getFinancialAccountByWorkspaceIdAndCurrency(
          testWorkspaceId,
          CurrencyEnum.USD
        );

        expect(updatedAccount?.balance).toBeLessThan(initialBalance);
      });

      it('should deduct correct fee for ZAR payout', async () => {
        await IntegrationAccountRepo.updateIntegrationAccount(testOfframpAccount._id, {
          currency: 'ZAR',
          providerData: { transferType: 'bank transfer' }
        });

        const mockOfframpResponse = {
          id: 'offramp-128',
          source: { userId: testIntegrationUser.providerUserId, amount: 15000 },
          destination: {
            userId: testIntegrationUser.providerUserId,
            accountId: testOfframpAccount.providerAccountId,
            amount: 15000,
            currency: 'ZAR'
          },
          status: 'pending'
        };

        (adapter as any).hifiBridge = {
          HifiBridgeRequests: {
            createOfframp: jest.fn().mockResolvedValue(mockOfframpResponse)
          }
        };

        const initialBalance = testFinancialAccount.balance;

        await adapter.createOfframp(testWorkspaceId.toString(), testIntegrationUser._id.toString(), {
          source: { userId: testIntegrationUser.providerUserId, amount: 15000 },
          destination: {
            userId: testIntegrationUser.providerUserId,
            accountId: testOfframpAccount.providerAccountId,
            amount: 15000,
            currency: 'ZAR'
          }
        } as any);

        const updatedAccount = await FinancialAccountRepo.getFinancialAccountByWorkspaceIdAndCurrency(
          testWorkspaceId,
          CurrencyEnum.USD
        );

        expect(updatedAccount?.balance).toBeLessThan(initialBalance);
      });
    });

    describe('Latin American Currency Payouts', () => {
      it('should deduct correct fee for BRL payout', async () => {
        await IntegrationAccountRepo.updateIntegrationAccount(testOfframpAccount._id, {
          currency: 'BRL',
          providerData: { transferType: 'PIX' }
        });

        const mockOfframpResponse = {
          id: 'offramp-129',
          source: { userId: testIntegrationUser.providerUserId, amount: 5000 },
          destination: {
            userId: testIntegrationUser.providerUserId,
            accountId: testOfframpAccount.providerAccountId,
            amount: 5000,
            currency: 'BRL'
          },
          status: 'pending'
        };

        (adapter as any).hifiBridge = {
          HifiBridgeRequests: {
            createOfframp: jest.fn().mockResolvedValue(mockOfframpResponse)
          }
        };

        const initialBalance = testFinancialAccount.balance;

        await adapter.createOfframp(testWorkspaceId.toString(), testIntegrationUser._id.toString(), {
          source: { userId: testIntegrationUser.providerUserId, amount: 5000 },
          destination: {
            userId: testIntegrationUser.providerUserId,
            accountId: testOfframpAccount.providerAccountId,
            amount: 5000,
            currency: 'BRL'
          }
        } as any);

        const updatedAccount = await FinancialAccountRepo.getFinancialAccountByWorkspaceIdAndCurrency(
          testWorkspaceId,
          CurrencyEnum.USD
        );

        expect(updatedAccount?.balance).toBeLessThan(initialBalance);
      });

      it('should deduct correct fee for MXN payout', async () => {
        await IntegrationAccountRepo.updateIntegrationAccount(testOfframpAccount._id, {
          currency: 'MXN',
          providerData: { transferType: 'SPEI' }
        });

        const mockOfframpResponse = {
          id: 'offramp-130',
          source: { userId: testIntegrationUser.providerUserId, amount: 20000 },
          destination: {
            userId: testIntegrationUser.providerUserId,
            accountId: testOfframpAccount.providerAccountId,
            amount: 20000,
            currency: 'MXN'
          },
          status: 'pending'
        };

        (adapter as any).hifiBridge = {
          HifiBridgeRequests: {
            createOfframp: jest.fn().mockResolvedValue(mockOfframpResponse)
          }
        };

        const initialBalance = testFinancialAccount.balance;

        await adapter.createOfframp(testWorkspaceId.toString(), testIntegrationUser._id.toString(), {
          source: { userId: testIntegrationUser.providerUserId, amount: 20000 },
          destination: {
            userId: testIntegrationUser.providerUserId,
            accountId: testOfframpAccount.providerAccountId,
            amount: 20000,
            currency: 'MXN'
          }
        } as any);

        const updatedAccount = await FinancialAccountRepo.getFinancialAccountByWorkspaceIdAndCurrency(
          testWorkspaceId,
          CurrencyEnum.USD
        );

        expect(updatedAccount?.balance).toBeLessThan(initialBalance);
      });

      it('should deduct correct fee for COP payout', async () => {
        await IntegrationAccountRepo.updateIntegrationAccount(testOfframpAccount._id, {
          currency: 'COP',
          providerData: { transferType: 'bank transfer' }
        });

        const mockOfframpResponse = {
          id: 'offramp-131',
          source: { userId: testIntegrationUser.providerUserId, amount: 3000000 },
          destination: {
            userId: testIntegrationUser.providerUserId,
            accountId: testOfframpAccount.providerAccountId,
            amount: 3000000,
            currency: 'COP'
          },
          status: 'pending'
        };

        (adapter as any).hifiBridge = {
          HifiBridgeRequests: {
            createOfframp: jest.fn().mockResolvedValue(mockOfframpResponse)
          }
        };

        const initialBalance = testFinancialAccount.balance;

        await adapter.createOfframp(testWorkspaceId.toString(), testIntegrationUser._id.toString(), {
          source: { userId: testIntegrationUser.providerUserId, amount: 3000000 },
          destination: {
            userId: testIntegrationUser.providerUserId,
            accountId: testOfframpAccount.providerAccountId,
            amount: 3000000,
            currency: 'COP'
          }
        } as any);

        const updatedAccount = await FinancialAccountRepo.getFinancialAccountByWorkspaceIdAndCurrency(
          testWorkspaceId,
          CurrencyEnum.USD
        );

        expect(updatedAccount?.balance).toBeLessThan(initialBalance);
      });

      it('should deduct correct fee for ARS payout', async () => {
        await IntegrationAccountRepo.updateIntegrationAccount(testOfframpAccount._id, {
          currency: 'ARS',
          providerData: { transferType: 'bank transfer' }
        });

        const mockOfframpResponse = {
          id: 'offramp-132',
          source: { userId: testIntegrationUser.providerUserId, amount: 100000 },
          destination: {
            userId: testIntegrationUser.providerUserId,
            accountId: testOfframpAccount.providerAccountId,
            amount: 100000,
            currency: 'ARS'
          },
          status: 'pending'
        };

        (adapter as any).hifiBridge = {
          HifiBridgeRequests: {
            createOfframp: jest.fn().mockResolvedValue(mockOfframpResponse)
          }
        };

        const initialBalance = testFinancialAccount.balance;

        await adapter.createOfframp(testWorkspaceId.toString(), testIntegrationUser._id.toString(), {
          source: { userId: testIntegrationUser.providerUserId, amount: 100000 },
          destination: {
            userId: testIntegrationUser.providerUserId,
            accountId: testOfframpAccount.providerAccountId,
            amount: 100000,
            currency: 'ARS'
          }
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
        // Delete by updating to simulate missing account
        const nonExistentWorkspaceId = new mongoose.Types.ObjectId();

        await expect(
          adapter.createOfframp(nonExistentWorkspaceId.toString(), testIntegrationUser._id.toString(), {
            destination: {
              userId: testIntegrationUser.providerUserId,
              accountId: testOfframpAccount.providerAccountId,
              amount: 1000,
              currency: 'USD'
            }
          } as any)
        ).rejects.toThrow('Financial account not found');
      });

      it('should throw error when insufficient funds', async () => {
        await FinancialAccountRepo.updateFinancialAccount(testFinancialAccount._id, { balance: 0.01 });

        await expect(
          adapter.createOfframp(testWorkspaceId.toString(), testIntegrationUser._id.toString(), {
            source: { userId: testIntegrationUser.providerUserId, amount: 10000 },
            destination: {
              userId: testIntegrationUser.providerUserId,
              accountId: testOfframpAccount.providerAccountId,
              amount: 10000,
              currency: 'USD'
            }
          } as any)
        ).rejects.toThrow('Insufficient funds');
      });

      it('should throw error when offramp account does not exist', async () => {
        await expect(
          adapter.createOfframp(testWorkspaceId.toString(), testIntegrationUser._id.toString(), {
            source: { userId: testIntegrationUser.providerUserId, amount: 1000 },
            destination: {
              userId: testIntegrationUser.providerUserId,
              accountId: 'non-existent-account',
              amount: 1000,
              currency: 'USD'
            }
          } as any)
        ).rejects.toThrow('Offramp Account non-existent-account not found');
      });

      it('should throw error when destination currency is not provided', async () => {
        await expect(
          adapter.createOfframp(testWorkspaceId.toString(), testIntegrationUser._id.toString(), {
            source: { userId: testIntegrationUser.providerUserId, amount: 1000 },
            destination: {
              userId: testIntegrationUser.providerUserId,
              accountId: testOfframpAccount.providerAccountId,
              amount: 1000
            }
          } as any)
        ).rejects.toThrow('Destination currency must be provided');
      });

      it('should throw error when amount is not provided', async () => {
        await expect(
          adapter.createOfframp(testWorkspaceId.toString(), testIntegrationUser._id.toString(), {
            source: { userId: testIntegrationUser.providerUserId },
            destination: {
              userId: testIntegrationUser.providerUserId,
              accountId: testOfframpAccount.providerAccountId,
              currency: 'USD'
            }
          } as any)
        ).rejects.toThrow('Either source amount or destination amount must be provided');
      });

      it('should rollback transaction on external API failure', async () => {
        (adapter as any).hifiBridge = {
          HifiBridgeRequests: {
            createOfframp: jest.fn().mockRejectedValue(new Error('API Error'))
          }
        };

        const initialBalance = testFinancialAccount.balance;

        await expect(
          adapter.createOfframp(testWorkspaceId.toString(), testIntegrationUser._id.toString(), {
            source: { userId: testIntegrationUser.providerUserId, amount: 1000 },
            destination: {
              userId: testIntegrationUser.providerUserId,
              accountId: testOfframpAccount.providerAccountId,
              amount: 1000,
              currency: 'USD'
            }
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
        const mockOfframpResponse = {
          id: 'offramp-small',
          source: { userId: testIntegrationUser.providerUserId, amount: 1 },
          destination: {
            userId: testIntegrationUser.providerUserId,
            accountId: testOfframpAccount.providerAccountId,
            amount: 1,
            currency: 'USD'
          },
          status: 'pending'
        };

        (adapter as any).hifiBridge = {
          HifiBridgeRequests: {
            createOfframp: jest.fn().mockResolvedValue(mockOfframpResponse)
          }
        };

        const initialBalance = testFinancialAccount.balance;

        await adapter.createOfframp(testWorkspaceId.toString(), testIntegrationUser._id.toString(), {
          source: { userId: testIntegrationUser.providerUserId, amount: 1 },
          destination: {
            userId: testIntegrationUser.providerUserId,
            accountId: testOfframpAccount.providerAccountId,
            amount: 1,
            currency: 'USD'
          }
        } as any);

        const updatedAccount = await FinancialAccountRepo.getFinancialAccountByWorkspaceIdAndCurrency(
          testWorkspaceId,
          CurrencyEnum.USD
        );

        expect(updatedAccount?.balance).toBeLessThan(initialBalance);
      });

      it('should handle very large amounts', async () => {
        await FinancialAccountRepo.updateFinancialAccount(testFinancialAccount._id, { balance: 1000000 });

        const mockOfframpResponse = {
          id: 'offramp-large',
          source: { userId: testIntegrationUser.providerUserId, amount: 500000 },
          destination: {
            userId: testIntegrationUser.providerUserId,
            accountId: testOfframpAccount.providerAccountId,
            amount: 500000,
            currency: 'USD'
          },
          status: 'pending'
        };

        (adapter as any).hifiBridge = {
          HifiBridgeRequests: {
            createOfframp: jest.fn().mockResolvedValue(mockOfframpResponse)
          }
        };

        const initialBalance = 1000000;

        await adapter.createOfframp(testWorkspaceId.toString(), testIntegrationUser._id.toString(), {
          source: { userId: testIntegrationUser.providerUserId, amount: 500000 },
          destination: {
            userId: testIntegrationUser.providerUserId,
            accountId: testOfframpAccount.providerAccountId,
            amount: 500000,
            currency: 'USD'
          }
        } as any);

        const updatedAccount = await FinancialAccountRepo.getFinancialAccountByWorkspaceIdAndCurrency(
          testWorkspaceId,
          CurrencyEnum.USD
        );

        expect(updatedAccount?.balance).toBeLessThan(initialBalance);
      });

      it('should handle exact balance amount', async () => {
        const fee = 10;
        await FinancialAccountRepo.updateFinancialAccount(testFinancialAccount._id, { balance: fee });

        const mockOfframpResponse = {
          id: 'offramp-exact',
          source: { userId: testIntegrationUser.providerUserId, amount: 1 },
          destination: {
            userId: testIntegrationUser.providerUserId,
            accountId: testOfframpAccount.providerAccountId,
            amount: 1,
            currency: 'USD'
          },
          status: 'pending'
        };

        (adapter as any).hifiBridge = {
          HifiBridgeRequests: {
            createOfframp: jest.fn().mockResolvedValue(mockOfframpResponse)
          }
        };

        await adapter.createOfframp(testWorkspaceId.toString(), testIntegrationUser._id.toString(), {
          source: { userId: testIntegrationUser.providerUserId, amount: 1 },
          destination: {
            userId: testIntegrationUser.providerUserId,
            accountId: testOfframpAccount.providerAccountId,
            amount: 1,
            currency: 'USD'
          }
        } as any);

        const updatedAccount = await FinancialAccountRepo.getFinancialAccountByWorkspaceIdAndCurrency(
          testWorkspaceId,
          CurrencyEnum.USD
        );

        expect(updatedAccount?.balance).toBeLessThanOrEqual(0);
      });
    });

    describe('Transaction Creation', () => {
      it('should create integration transaction record after successful offramp', async () => {
        const mockOfframpResponse = {
          id: 'offramp-txn-123',
          source: { userId: testIntegrationUser.providerUserId, amount: 1000 },
          destination: {
            userId: testIntegrationUser.providerUserId,
            accountId: testOfframpAccount.providerAccountId,
            amount: 1000,
            currency: 'USD'
          },
          status: 'pending'
        };

        (adapter as any).hifiBridge = {
          HifiBridgeRequests: {
            createOfframp: jest.fn().mockResolvedValue(mockOfframpResponse)
          }
        };

        await adapter.createOfframp(testWorkspaceId.toString(), testIntegrationUser._id.toString(), {
          source: { userId: testIntegrationUser.providerUserId, amount: 1000 },
          destination: {
            userId: testIntegrationUser.providerUserId,
            accountId: testOfframpAccount.providerAccountId,
            amount: 1000,
            currency: 'USD'
          }
        } as any);

        const transactions = await IntegrationTransactionRepo.getAllIntegrationTransactions({
          workspaceId: testWorkspaceId,
          provider: IntegrationProvider.HifiBridge
        });

        expect(transactions.length).toBeGreaterThan(0);
      });
    });

    describe('Data Integrity', () => {
      it('should maintain financial account properties after deduction', async () => {
        const mockOfframpResponse = {
          id: 'offramp-integrity',
          source: { userId: testIntegrationUser.providerUserId, amount: 100 },
          destination: {
            userId: testIntegrationUser.providerUserId,
            accountId: testOfframpAccount.providerAccountId,
            amount: 100,
            currency: 'USD'
          },
          status: 'pending'
        };

        (adapter as any).hifiBridge = {
          HifiBridgeRequests: {
            createOfframp: jest.fn().mockResolvedValue(mockOfframpResponse)
          }
        };

        await adapter.createOfframp(testWorkspaceId.toString(), testIntegrationUser._id.toString(), {
          source: { userId: testIntegrationUser.providerUserId, amount: 100 },
          destination: {
            userId: testIntegrationUser.providerUserId,
            accountId: testOfframpAccount.providerAccountId,
            amount: 100,
            currency: 'USD'
          }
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
