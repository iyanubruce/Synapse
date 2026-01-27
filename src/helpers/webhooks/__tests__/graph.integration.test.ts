import mongoose from 'mongoose';
import { handleGraphWebhookEvent } from '../graph';
import * as IntegrationBankAccountRepo from '../../../database/repositories/integrations/account';
import * as IntegrationCardRepo from '../../../database/repositories/integrations/card';
import * as IntegrationTransactionRepo from '../../../database/repositories/integrations/transaction';
import * as FinancialAccountRepo from '../../../database/repositories/financial-account';
import { IntegrationProvider } from '../../../constants/integrations';
import { IntegrationAccountAttributes } from '../../../database/models/integrations/account';
import { IntegrationCardAttributes } from '../../../database/models/integrations/card';
import { FinancialAccountAttributes } from '../../../database/models/financial-account';
import * as Redis from '../../../utils/redis';
import config from '../../../config/env';
import { logger } from '@sentry/node';

const MONGODB_TEST_URI = config.application.testing.database.mongodb_uri;
const MAX_RETRIES = 5;
const RETRY_DELAY_MS = 1000;

jest.mock('../../../utils/redis');

describe('Graph Webhook Integration Tests', () => {
  let testWorkspaceId: mongoose.Types.ObjectId;
  let testIntegrationUserId: mongoose.Types.ObjectId;
  let testIntegrationBankAccount: IntegrationAccountAttributes;
  let testIntegrationCard: IntegrationCardAttributes;
  let testFinancialAccount: FinancialAccountAttributes;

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

    // Setup test data
    testWorkspaceId = new mongoose.Types.ObjectId();
    testIntegrationUserId = new mongoose.Types.ObjectId();

    testFinancialAccount = await FinancialAccountRepo.createFinancialAccount({
      workspaceId: testWorkspaceId,
      balance: 100000,
      currency: 'USD',
      stripeCustomerId: 'stripe-customer-123',
      status: 'active',
      environment: 'production'
    } as any);

    testIntegrationBankAccount = await IntegrationBankAccountRepo.createIntegrationAccount({
      workspaceId: testWorkspaceId,
      integrationUserId: testIntegrationUserId,
      provider: IntegrationProvider.Graph,
      providerAccountId: 'graph-account-123',
      accountNumber: '1234567890',
      accountName: 'Test Account',
      currency: 'NGN',
      balance: 50000,
      status: 'pending',
      environment: 'production',
      raw: {
        id: 'graph-account-123',
        name: 'Test Account',
        currency: 'NGN',
        balance: 5000000,
        status: 'pending'
      }
    } as any);

    testIntegrationCard = await IntegrationCardRepo.createIntegrationCard({
      workspaceId: testWorkspaceId,
      integrationUserId: testIntegrationUserId,
      provider: IntegrationProvider.Graph,
      providerCardId: 'graph-card-123',
      cardType: 'virtual',
      currency: 'USD',
      balance: 1000,
      status: 'pending',
      environment: 'production',
      raw: {
        id: 'graph-card-123',
        type: 'virtual',
        currency: 'USD',
        balance: 100000,
        status: 'pending'
      }
    } as any);

    jest.clearAllMocks();
  });

  describe('Router', () => {
    it('should route to the correct handler based on event type', async () => {
      const testEvent = {
        event_type: 'account.created',
        data: {
          id: testIntegrationBankAccount.providerAccountId,
          holder_id: testIntegrationUserId.toString(),
          holder_type: 'user',
          label: 'Test Account Label',
          account_name: 'Test Account',
          account_number: '1234567890',
          routing_number: '987654321',
          bank_name: 'Test Bank',
          bank_code: null,
          bank_address: {
            city: 'Lagos',
            country: 'NG',
            line1: '123 Test Street',
            line2: null,
            postal_code: '100001',
            state: 'Lagos'
          },
          currency: 'NGN',
          balance: 5000000,
          credit_pending: 0,
          debit_pending: 0,
          type: 'deposit',
          status: 'active',
          is_deleted: false,
          created_at: '2025-03-07T14:51:44.099Z',
          updated_at: '2025-03-07T14:51:44.099Z'
        }
      };

      const result = await handleGraphWebhookEvent(testEvent);

      expect(result).toBeDefined();
      expect(result.event_type).toBe('account.created');
      expect(result.workspace).toEqual(testWorkspaceId);
    });

    it('should log debug message for unknown event types', async () => {
      const testEvent = {
        event_type: 'unknown.event',
        data: {
          id: 'test-id'
        }
      };

      const result = await handleGraphWebhookEvent(testEvent);
      expect(result).toBeUndefined();
    });
  });

  describe('Account Events', () => {
    describe('account.created', () => {
      it('should handle account.created event', async () => {
        const testEvent = {
          event_type: 'account.created',
          data: {
            id: testIntegrationBankAccount.providerAccountId,
            holder_id: testIntegrationUserId.toString(),
            holder_type: 'user',
            label: 'Test Account Label',
            account_name: 'Test Account',
            account_number: '1234567890',
            routing_number: '987654321',
            bank_name: 'Test Bank',
            bank_code: null,
            bank_address: {
              city: 'Lagos',
              country: 'NG',
              line1: '123 Test Street',
              line2: null,
              postal_code: '100001',
              state: 'Lagos'
            },
            currency: 'NGN',
            balance: 5000000,
            credit_pending: 0,
            debit_pending: 0,
            type: 'deposit',
            status: 'active',
            is_deleted: false,
            created_at: '2025-03-07T14:51:44.099Z',
            updated_at: '2025-03-07T14:51:44.099Z'
          }
        };

        const result = await handleGraphWebhookEvent(testEvent);

        expect(result).toBeDefined();
        expect(result.event_type).toBe('account.created');
        expect(result.workspace).toEqual(testWorkspaceId);
        expect(result.account).toBeDefined();
        expect(result.account.id).toBe(testIntegrationBankAccount._id.toString());

        // Verify account was updated
        const updatedAccount = await IntegrationBankAccountRepo.getIntegrationAccountByProviderId(
          testIntegrationBankAccount.providerAccountId
        );
        expect(updatedAccount?.status).toBe('active');
      });

      it('should update existing financial account status when account already exists', async () => {
        // Create a financial account with the same provider ID
        const financialAccount = await FinancialAccountRepo.createFinancialAccount({
          workspaceId: testWorkspaceId,
          providerId: testIntegrationBankAccount.providerAccountId,
          balance: 100000,
          currency: 'NGN',
          stripeCustomerId: 'stripe-customer-456',
          status: 'pending',
          environment: 'production'
        } as any);

        const testEvent = {
          event_type: 'account.created',
          data: {
            id: testIntegrationBankAccount.providerAccountId,
            holder_id: testIntegrationUserId.toString(),
            holder_type: 'user',
            label: 'Test Account Label',
            account_name: 'Test Account',
            account_number: '1234567890',
            routing_number: '987654321',
            bank_name: 'Test Bank',
            bank_code: null,
            bank_address: {
              city: 'Lagos',
              country: 'NG',
              line1: '123 Test Street',
              line2: null,
              postal_code: '100001',
              state: 'Lagos'
            },
            currency: 'NGN',
            balance: 5000000,
            credit_pending: 0,
            debit_pending: 0,
            type: 'deposit',
            status: 'active',
            is_deleted: false,
            created_at: '2025-03-07T14:51:44.099Z',
            updated_at: '2025-03-07T14:51:44.099Z'
          }
        };

        await handleGraphWebhookEvent(testEvent);

        // Verify financial account status was updated
        const updatedFinancialAccount = await FinancialAccountRepo.getFinancialAccountByProviderId(
          testIntegrationBankAccount.providerAccountId
        );
        expect(updatedFinancialAccount?.status).toBe('active');
      });

      it('should skip sync when no local account found', async () => {
        const testEvent = {
          event_type: 'account.created',
          data: {
            id: 'non-existent-account-id',
            holder_id: 'non-existent-user',
            holder_type: 'user',
            label: 'Test Account Label',
            account_name: 'Test Account',
            account_number: '1234567890',
            routing_number: '987654321',
            bank_name: 'Test Bank',
            bank_code: null,
            bank_address: {
              city: 'Lagos',
              country: 'NG',
              line1: '123 Test Street',
              line2: null,
              postal_code: '100001',
              state: 'Lagos'
            },
            currency: 'NGN',
            balance: 5000000,
            credit_pending: 0,
            debit_pending: 0,
            type: 'deposit',
            status: 'active',
            is_deleted: false,
            created_at: '2025-03-07T14:51:44.099Z',
            updated_at: '2025-03-07T14:51:44.099Z'
          }
        };

        const result = await handleGraphWebhookEvent(testEvent);
        expect(result).toBeUndefined();
      });
    });

    describe('account.issuance.failed', () => {
      it('should handle account.issuance.failed event', async () => {
        const testEvent = {
          event_type: 'account.issuance.failed',
          data: {
            id: testIntegrationBankAccount.providerAccountId,
            holder_id: testIntegrationUserId.toString(),
            holder_type: 'user',
            label: 'Test Account Label',
            account_name: 'Test Account',
            account_number: null,
            routing_number: null,
            bank_name: null,
            bank_code: null,
            bank_address: null,
            currency: 'NGN',
            balance: 0,
            credit_pending: 0,
            debit_pending: 0,
            type: 'deposit',
            status: 'failed',
            is_deleted: false,
            created_at: '2025-03-07T14:51:44.099Z',
            updated_at: '2025-03-07T14:51:44.099Z'
          }
        };

        const result = await handleGraphWebhookEvent(testEvent);

        expect(result).toBeDefined();
        expect(result.event_type).toBe('account.issuance.failed');
        expect(result.workspace).toEqual(testWorkspaceId);

        // Verify account status was updated
        const updatedAccount = await IntegrationBankAccountRepo.getIntegrationAccountByProviderId(
          testIntegrationBankAccount.providerAccountId
        );
        expect(updatedAccount?.status).toBe('failed');
      });

      it('should update financial account status and clear Redis cache for NGN account', async () => {
        const financialAccount = await FinancialAccountRepo.createFinancialAccount({
          workspaceId: testWorkspaceId,
          providerId: testIntegrationBankAccount.providerAccountId,
          balance: 100000,
          currency: 'NGN',
          stripeCustomerId: 'stripe-customer-456',
          status: 'pending',
          environment: 'production'
        } as any);

        const testEvent = {
          event_type: 'account.issuance.failed',
          data: {
            id: testIntegrationBankAccount.providerAccountId,
            holder_id: testIntegrationUserId.toString(),
            holder_type: 'user',
            label: 'Test Account Label',
            account_name: 'Test Account',
            account_number: null,
            routing_number: null,
            bank_name: null,
            bank_code: null,
            bank_address: null,
            currency: 'NGN',
            balance: 0,
            credit_pending: 0,
            debit_pending: 0,
            type: 'deposit',
            status: 'failed',
            is_deleted: false,
            created_at: '2025-03-07T14:51:44.099Z',
            updated_at: '2025-03-07T14:51:44.099Z'
          }
        };

        await handleGraphWebhookEvent(testEvent);

        const updatedFinancialAccount = await FinancialAccountRepo.getFinancialAccountByProviderId(
          testIntegrationBankAccount.providerAccountId
        );
        expect(updatedFinancialAccount?.status).toBe('failed');
        expect(Redis.del).toHaveBeenCalled();
      });
    });

    describe('account.migrated', () => {
      it('should handle account.migrated event', async () => {
        const testEvent = {
          event_type: 'account.migrated',
          data: {
            id: testIntegrationBankAccount.providerAccountId,
            holder_id: testIntegrationUserId.toString(),
            holder_type: 'user',
            label: 'Migrated Account Label',
            account_name: 'Migrated Account',
            account_number: '1234567890',
            routing_number: '987654321',
            bank_name: 'Test Bank',
            bank_code: null,
            bank_address: {
              city: 'Lagos',
              country: 'NG',
              line1: '123 Test Street',
              line2: null,
              postal_code: '100001',
              state: 'Lagos'
            },
            currency: 'NGN',
            balance: 6000000,
            credit_pending: 0,
            debit_pending: 0,
            type: 'deposit',
            status: 'active',
            is_deleted: false,
            migration_meta: {
              previous: 'old-account-123',
              next: null,
              balance_brought: 5000000,
              balance_carried: 6000000,
              balance_refunded: 0
            },
            created_at: '2025-03-07T14:51:44.099Z',
            updated_at: '2025-03-07T14:51:44.099Z'
          }
        };

        const result = await handleGraphWebhookEvent(testEvent);

        expect(result).toBeDefined();
        expect(result.event_type).toBe('account.migrated');
        expect(result.workspace).toEqual(testWorkspaceId);

        const updatedAccount = await IntegrationBankAccountRepo.getIntegrationAccountByProviderId(
          testIntegrationBankAccount.providerAccountId
        );
        expect(updatedAccount).toBeDefined();
      });
    });

    describe('account.closed', () => {
      it('should handle account.closed event', async () => {
        const testEvent = {
          event_type: 'account.closed',
          data: {
            id: testIntegrationBankAccount.providerAccountId,
            holder_id: testIntegrationUserId.toString(),
            holder_type: 'user',
            label: 'Test Account Label',
            account_name: 'Test Account',
            account_number: '1234567890',
            routing_number: '987654321',
            bank_name: 'Test Bank',
            bank_code: null,
            bank_address: {
              city: 'Lagos',
              country: 'NG',
              line1: '123 Test Street',
              line2: null,
              postal_code: '100001',
              state: 'Lagos'
            },
            currency: 'NGN',
            balance: 0,
            credit_pending: 0,
            debit_pending: 0,
            type: 'deposit',
            status: 'closed',
            is_deleted: false,
            created_at: '2025-03-07T14:51:44.099Z',
            updated_at: '2025-03-08T14:51:44.099Z'
          }
        };

        const result = await handleGraphWebhookEvent(testEvent);

        expect(result).toBeDefined();
        expect(result.event_type).toBe('account.closed');
        expect(result.workspace).toEqual(testWorkspaceId);

        const updatedAccount = await IntegrationBankAccountRepo.getIntegrationAccountByProviderId(
          testIntegrationBankAccount.providerAccountId
        );
        expect(updatedAccount?.status).toBe('closed');
      });
    });

    describe('account.updated', () => {
      it('should handle account.updated event', async () => {
        const testEvent = {
          event_type: 'account.updated',
          data: {
            id: testIntegrationBankAccount.providerAccountId,
            holder_id: testIntegrationUserId.toString(),
            holder_type: 'user',
            label: 'Updated Account Label',
            account_name: 'Updated Account Name',
            account_number: '1234567890',
            routing_number: '987654321',
            bank_name: 'Test Bank',
            bank_code: null,
            bank_address: {
              city: 'Lagos',
              country: 'NG',
              line1: '123 Test Street',
              line2: null,
              postal_code: '100001',
              state: 'Lagos'
            },
            currency: 'NGN',
            balance: 7500000,
            credit_pending: 0,
            debit_pending: 0,
            type: 'deposit',
            status: 'active',
            is_deleted: false,
            created_at: '2025-03-07T14:51:44.099Z',
            updated_at: '2025-03-07T14:51:44.099Z'
          }
        };

        const result = await handleGraphWebhookEvent(testEvent);

        expect(result).toBeDefined();
        expect(result.event_type).toBe('account.updated');
        expect(result.workspace).toEqual(testWorkspaceId);

        const updatedAccount = await IntegrationBankAccountRepo.getIntegrationAccountByProviderId(
          testIntegrationBankAccount.providerAccountId
        );
        expect(updatedAccount).toBeDefined();
      });
    });
  });

  describe('Card Events', () => {
    describe('card.created', () => {
      it('should handle card.created event', async () => {
        const testEvent = {
          event_type: 'card.created',
          data: {
            id: testIntegrationCard.providerCardId,
            holder_id: testIntegrationUserId.toString(),
            holder_type: 'user',
            balance: 100000,
            currency: 'USD',
            brand: 'visa',
            label: 'Test Card Label',
            cardholder_name: 'Test User',
            number_masked: '************1234',
            number: '4111111111111234',
            exp_month: '12',
            exp_year: '2027',
            cvv: '123',
            pin: null,
            billing_address: {
              address_type: 'billing',
              city: 'Lagos',
              country: 'NG',
              line1: '123 Test Street',
              line2: 'Apt 4B',
              postal_code: '100001',
              state: 'Lagos'
            },
            is_deleted: false,
            status: 'active',
            created_at: '2025-03-07T14:51:44.099Z',
            updated_at: '2025-03-07T14:51:44.099Z'
          }
        };

        const result = await handleGraphWebhookEvent(testEvent);

        expect(result).toBeDefined();
        expect(result.event_type).toBe('card.created');
        expect(result.workspace).toEqual(testWorkspaceId);
        expect(result.card).toBeDefined();

        const updatedCard = await IntegrationCardRepo.getIntegrationCardByProviderId(testIntegrationCard.providerCardId);
        expect(updatedCard?.status).toBe('active');
      });

      it('should skip sync when no local card found', async () => {
        const testEvent = {
          event_type: 'card.created',
          data: {
            id: 'non-existent-card-id',
            holder_id: 'non-existent-user',
            holder_type: 'user',
            balance: 100000,
            currency: 'USD',
            brand: 'visa',
            label: 'Test Card Label',
            cardholder_name: 'Test User',
            number_masked: '************1234',
            number: '4111111111111234',
            exp_month: '12',
            exp_year: '2027',
            cvv: '123',
            pin: null,
            billing_address: {
              address_type: 'billing',
              city: 'Lagos',
              country: 'NG',
              line1: '123 Test Street',
              line2: 'Apt 4B',
              postal_code: '100001',
              state: 'Lagos'
            },
            is_deleted: false,
            status: 'active',
            created_at: '2025-03-07T14:51:44.099Z',
            updated_at: '2025-03-07T14:51:44.099Z'
          }
        };

        const result = await handleGraphWebhookEvent(testEvent);
        expect(result).toBeUndefined();
      });
    });

    describe('card.issuance.failed', () => {
      it('should handle card.issuance.failed event and refund balance', async () => {
        const initialBalance = testFinancialAccount.balance;
        const refundAmount = 5000;

        const testEvent = {
          event_type: 'card.issuance.failed',
          data: {
            id: testIntegrationCard.providerCardId,
            holder_id: testIntegrationUserId.toString(),
            holder_type: 'user',
            balance: refundAmount,
            currency: 'USD',
            brand: 'visa',
            label: 'Test Card Label',
            cardholder_name: 'Test User',
            number_masked: null,
            number: null,
            exp_month: null,
            exp_year: null,
            cvv: null,
            pin: null,
            billing_address: null,
            is_deleted: false,
            status: 'failed',
            created_at: '2025-03-07T14:51:44.099Z',
            updated_at: '2025-03-07T14:51:44.099Z'
          }
        };

        const result = await handleGraphWebhookEvent(testEvent);

        expect(result).toBeDefined();
        expect(result.event_type).toBe('card.issuance.failed');
        expect(result.workspace).toEqual(testWorkspaceId);

        // Verify financial account was refunded
        const updatedFinancialAccount = await FinancialAccountRepo.getFinancialAccountByWorkspaceId(testWorkspaceId);
        expect(updatedFinancialAccount?.balance).toBe(initialBalance + refundAmount);

        const updatedCard = await IntegrationCardRepo.getIntegrationCardByProviderId(testIntegrationCard.providerCardId);
        expect(updatedCard?.status).toBe('failed');
      });

      it('should handle card.issuance.failed with zero balance', async () => {
        const initialBalance = testFinancialAccount.balance;

        const testEvent = {
          event_type: 'card.issuance.failed',
          data: {
            id: testIntegrationCard.providerCardId,
            holder_id: testIntegrationUserId.toString(),
            holder_type: 'user',
            balance: 0,
            currency: 'USD',
            brand: 'visa',
            label: 'Test Card Label',
            cardholder_name: 'Test User',
            number_masked: null,
            number: null,
            exp_month: null,
            exp_year: null,
            cvv: null,
            pin: null,
            billing_address: null,
            is_deleted: false,
            status: 'failed',
            created_at: '2025-03-07T14:51:44.099Z',
            updated_at: '2025-03-07T14:51:44.099Z'
          }
        };

        const result = await handleGraphWebhookEvent(testEvent);

        expect(result).toBeDefined();

        // Verify no refund was made
        const updatedFinancialAccount = await FinancialAccountRepo.getFinancialAccountByWorkspaceId(testWorkspaceId);
        expect(updatedFinancialAccount?.balance).toBe(initialBalance);
      });
    });

    describe('card.frozen', () => {
      it('should handle card.frozen event', async () => {
        const testEvent = {
          event_type: 'card.frozen',
          data: {
            id: testIntegrationCard.providerCardId,
            holder_id: testIntegrationUserId.toString(),
            holder_type: 'user',
            balance: 100000,
            currency: 'USD',
            brand: 'visa',
            label: 'Test Card Label',
            cardholder_name: 'Test User',
            number_masked: '************1234',
            number: '4111111111111234',
            exp_month: '12',
            exp_year: '2027',
            cvv: '123',
            pin: null,
            billing_address: {
              address_type: 'billing',
              city: 'Lagos',
              country: 'NG',
              line1: '123 Test Street',
              line2: 'Apt 4B',
              postal_code: '100001',
              state: 'Lagos'
            },
            is_deleted: false,
            status: 'frozen',
            created_at: '2025-03-07T14:51:44.099Z',
            updated_at: '2025-03-07T14:51:44.099Z'
          }
        };

        const result = await handleGraphWebhookEvent(testEvent);

        expect(result).toBeDefined();
        expect(result.event_type).toBe('card.frozen');
        expect(result.workspace).toEqual(testWorkspaceId);

        const updatedCard = await IntegrationCardRepo.getIntegrationCardByProviderId(testIntegrationCard.providerCardId);
        expect(updatedCard?.status).toBe('frozen');
      });
    });

    describe('card.closed', () => {
      it('should handle card.closed event', async () => {
        const testEvent = {
          event_type: 'card.closed',
          data: {
            id: testIntegrationCard.providerCardId,
            holder_id: testIntegrationUserId.toString(),
            holder_type: 'user',
            balance: 0,
            currency: 'USD',
            brand: 'visa',
            label: 'Test Card Label',
            cardholder_name: 'Test User',
            number_masked: '************1234',
            number: '4111111111111234',
            exp_month: '12',
            exp_year: '2027',
            cvv: '123',
            pin: null,
            billing_address: {
              address_type: 'billing',
              city: 'Lagos',
              country: 'NG',
              line1: '123 Test Street',
              line2: 'Apt 4B',
              postal_code: '100001',
              state: 'Lagos'
            },
            is_deleted: false,
            status: 'closed',
            created_at: '2025-03-07T14:51:44.099Z',
            updated_at: '2025-03-07T14:51:44.099Z',
            event_transaction: {
              id: 'txn-close-123',
              object_type: 'transaction',
              card_id: testIntegrationCard.providerCardId,
              account_id: null,
              account_type: null,
              kind: 'card',
              deposit_id: null,
              payout_id: null,
              charge_id: 'charge-123',
              linked_transaction_id: null,
              type: 'refund',
              description: 'Card closure refund',
              origin: 'system',
              category: 'refund',
              currency: 'USD',
              amount: 0,
              balance_before: 0,
              balance_after: 0,
              status: 'completed',
              created_at: '2025-03-07T14:51:44.099Z',
              updated_at: '2025-03-07T14:51:44.099Z'
            }
          }
        };

        const result = await handleGraphWebhookEvent(testEvent);

        expect(result).toBeDefined();
        expect(result.event_type).toBe('card.closed');
        expect(result.workspace).toEqual(testWorkspaceId);

        const updatedCard = await IntegrationCardRepo.getIntegrationCardByProviderId(testIntegrationCard.providerCardId);
        expect(updatedCard?.status).toBe('closed');
      });
    });
  });

  describe('Transaction Events', () => {
    describe('account.credit', () => {
      it('should handle account.credit event for financial account', async () => {
        const financialAccount = await FinancialAccountRepo.createFinancialAccount({
          workspaceId: testWorkspaceId,
          providerId: testIntegrationBankAccount.providerAccountId,
          balance: 100000,
          currency: 'NGN',
          stripeCustomerId: 'stripe-customer-789',
          status: 'active',
          environment: 'production'
        } as any);

        const initialBalance = financialAccount.balance;
        const creditAmount = 5000000; // 50000 in base currency

        const testEvent = {
          event_type: 'account.credit',
          data: {
            id: 'txn-credit-123',
            account_id: testIntegrationBankAccount.providerAccountId,
            amount: creditAmount,
            balance_after: 5050000,
            balance_before: 50000,
            bank_account: {
              id: testIntegrationBankAccount.providerAccountId,
              holder_id: testIntegrationUserId.toString(),
              holder_type: 'user',
              label: 'Test Account Label',
              account_name: 'Test Account',
              account_number: '1234567890',
              routing_number: '987654321',
              bank_name: 'Test Bank',
              bank_code: null,
              bank_address: {
                city: 'Lagos',
                country: 'NG',
                line1: '123 Test Street',
                line2: null,
                postal_code: '100001',
                state: 'Lagos'
              },
              currency: 'NGN',
              balance: 5050000,
              credit_pending: 0,
              debit_pending: 0,
              type: 'deposit',
              status: 'active',
              block_expiry: null,
              created_at: '2025-03-07T14:51:44.099Z',
              updated_at: '2025-03-07T14:51:44.099Z'
            },
            created_at: '2025-03-07T14:51:44.099Z',
            currency: 'NGN',
            deposit: {
              id: 'deposit-123',
              account_id: testIntegrationBankAccount.providerAccountId,
              amount: creditAmount,
              amount_settled: creditAmount,
              created_at: '2025-03-07T14:51:44.099Z',
              currency: 'NGN',
              fee: 0,
              payer: {
                account_number: '9876543210',
                bank_name: 'Sender Bank',
                name: 'John Doe',
                routing_number: '123456789',
                routing_type: 'ach',
                trace_number: 'TRACE123'
              },
              status: 'completed',
              type: 'ach',
              updated_at: '2025-03-07T14:51:44.099Z'
            },
            deposit_id: 'deposit-123',
            description: 'ACH deposit',
            kind: 'account',
            linked_transaction_id: null,
            payout_id: null,
            status: 'completed',
            type: 'credit',
            updated_at: '2025-03-07T14:51:44.099Z'
          }
        };

        await handleGraphWebhookEvent(testEvent);

        const updatedFinancialAccount = await FinancialAccountRepo.getFinancialAccountByProviderId(
          testIntegrationBankAccount.providerAccountId
        );
        expect(updatedFinancialAccount?.balance).toBe(initialBalance + Math.floor(creditAmount / 100));
      });

      it('should create transaction for account.credit event when no financial account exists', async () => {
        const creditAmount = 5000000;

        const testEvent = {
          event_type: 'account.credit',
          data: {
            id: 'txn-credit-456',
            account_id: testIntegrationBankAccount.providerAccountId,
            amount: creditAmount,
            balance_after: 5050000,
            balance_before: 50000,
            bank_account: {
              id: testIntegrationBankAccount.providerAccountId,
              holder_id: testIntegrationUserId.toString(),
              holder_type: 'user',
              label: 'Test Account Label',
              account_name: 'Test Account',
              account_number: '1234567890',
              routing_number: '987654321',
              bank_name: 'Test Bank',
              bank_code: null,
              bank_address: {
                city: 'Lagos',
                country: 'NG',
                line1: '123 Test Street',
                line2: null,
                postal_code: '100001',
                state: 'Lagos'
              },
              currency: 'NGN',
              balance: 5050000,
              credit_pending: 0,
              debit_pending: 0,
              type: 'deposit',
              status: 'active',
              block_expiry: null,
              created_at: '2025-03-07T14:51:44.099Z',
              updated_at: '2025-03-07T14:51:44.099Z'
            },
            created_at: '2025-03-07T14:51:44.099Z',
            currency: 'NGN',
            deposit: {
              id: 'deposit-456',
              account_id: testIntegrationBankAccount.providerAccountId,
              amount: creditAmount,
              amount_settled: creditAmount,
              created_at: '2025-03-07T14:51:44.099Z',
              currency: 'NGN',
              fee: 0,
              payer: {
                account_number: '9876543210',
                bank_name: 'Sender Bank',
                name: 'John Doe',
                routing_number: '123456789',
                routing_type: 'ach',
                trace_number: 'TRACE456'
              },
              status: 'completed',
              type: 'ach',
              updated_at: '2025-03-07T14:51:44.099Z'
            },
            deposit_id: 'deposit-456',
            description: 'ACH deposit',
            kind: 'account',
            linked_transaction_id: null,
            payout_id: null,
            status: 'completed',
            type: 'credit',
            updated_at: '2025-03-07T14:51:44.099Z'
          }
        };

        const result = await handleGraphWebhookEvent(testEvent);

        expect(result).toBeDefined();
        expect(result.event_type).toBe('account.credit');
        expect(result.transaction).toBeDefined();
        expect(result.account).toBeDefined();
      });

      it('should handle account.credit for sub-account', async () => {
        // Create parent financial account
        const parentFinancialAccount = await FinancialAccountRepo.createFinancialAccount({
          workspaceId: testWorkspaceId,
          balance: 100000,
          currency: 'USD',
          stripeCustomerId: 'stripe-customer-parent',
          status: 'active',
          environment: 'production'
        } as any);

        const subAccountObjectId = new mongoose.Types.ObjectId();

        // Create sub-account financial account
        const subAccountFinancialAccount = await FinancialAccountRepo.createFinancialAccount({
          workspaceId: testWorkspaceId,
          providerId: testIntegrationBankAccount.providerAccountId,
          balance: 0,
          currency: 'NGN',
          type: 'sub_account',
          subAccountId: subAccountObjectId,
          stripeCustomerId: 'stripe-customer-sub',
          status: 'active',
          environment: 'production'
        } as any);

        // Update parent to reference sub-account
        await FinancialAccountRepo.updateFinancialAccount(parentFinancialAccount._id, {
          subAccountId: subAccountObjectId
        });

        const initialParentBalance = parentFinancialAccount.balance;
        const creditAmount = 1000000; // 10000 NGN in kobo

        const testEvent = {
          event_type: 'account.credit',
          data: {
            id: 'txn-credit-sub-123',
            account_id: testIntegrationBankAccount.providerAccountId,
            amount: creditAmount,
            balance_after: 1050000,
            balance_before: 50000,
            bank_account: {
              id: testIntegrationBankAccount.providerAccountId,
              holder_id: testIntegrationUserId.toString(),
              holder_type: 'user',
              label: 'Sub Account Label',
              account_name: 'Sub Account',
              account_number: '1234567890',
              routing_number: '987654321',
              bank_name: 'Test Bank',
              bank_code: null,
              bank_address: {
                city: 'Lagos',
                country: 'NG',
                line1: '123 Test Street',
                line2: null,
                postal_code: '100001',
                state: 'Lagos'
              },
              currency: 'NGN',
              balance: 1050000,
              credit_pending: 0,
              debit_pending: 0,
              type: 'deposit',
              status: 'active',
              block_expiry: null,
              created_at: '2025-03-07T14:51:44.099Z',
              updated_at: '2025-03-07T14:51:44.099Z'
            },
            created_at: '2025-03-07T14:51:44.099Z',
            currency: 'NGN',
            deposit: {
              id: 'deposit-sub-123',
              account_id: testIntegrationBankAccount.providerAccountId,
              amount: creditAmount,
              amount_settled: creditAmount,
              created_at: '2025-03-07T14:51:44.099Z',
              currency: 'NGN',
              fee: 0,
              payer: {
                account_number: '9876543210',
                bank_name: 'Sender Bank',
                name: 'John Doe',
                routing_number: '123456789',
                routing_type: 'ach',
                trace_number: 'TRACESUB123'
              },
              status: 'completed',
              type: 'ach',
              updated_at: '2025-03-07T14:51:44.099Z'
            },
            deposit_id: 'deposit-sub-123',
            description: 'ACH deposit to sub-account',
            kind: 'account',
            linked_transaction_id: null,
            payout_id: null,
            status: 'completed',
            type: 'credit',
            updated_at: '2025-03-07T14:51:44.099Z'
          }
        };

        await handleGraphWebhookEvent(testEvent);

        // Verify parent account was credited with converted amount
        const updatedParentAccount = await FinancialAccountRepo.getFinancialAccountById(parentFinancialAccount._id);
        expect(updatedParentAccount?.balance).toBeGreaterThan(initialParentBalance);
      });

      it('should skip sync when no local account found', async () => {
        const testEvent = {
          event_type: 'account.credit',
          data: {
            id: 'txn-credit-789',
            account_id: 'non-existent-account',
            amount: 1000000,
            balance_after: 1050000,
            balance_before: 50000,
            bank_account: {
              id: 'non-existent-account',
              holder_id: 'non-existent-user',
              holder_type: 'user',
              label: 'Non-existent Account',
              account_name: 'Non-existent',
              account_number: '0000000000',
              routing_number: '000000000',
              bank_name: 'Test Bank',
              bank_code: null,
              bank_address: {
                city: 'Lagos',
                country: 'NG',
                line1: '123 Test Street',
                line2: null,
                postal_code: '100001',
                state: 'Lagos'
              },
              currency: 'NGN',
              balance: 1050000,
              credit_pending: 0,
              debit_pending: 0,
              type: 'deposit',
              status: 'active',
              block_expiry: null,
              created_at: '2025-03-07T14:51:44.099Z',
              updated_at: '2025-03-07T14:51:44.099Z'
            },
            created_at: '2025-03-07T14:51:44.099Z',
            currency: 'NGN',
            deposit: {
              id: 'deposit-789',
              account_id: 'non-existent-account',
              amount: 1000000,
              amount_settled: 1000000,
              created_at: '2025-03-07T14:51:44.099Z',
              currency: 'NGN',
              fee: 0,
              payer: {
                account_number: null,
                bank_name: 'Sender Bank',
                name: 'John Doe',
                routing_number: '123456789',
                routing_type: 'ach',
                trace_number: 'TRACE789'
              },
              status: 'completed',
              type: 'ach',
              updated_at: '2025-03-07T14:51:44.099Z'
            },
            deposit_id: 'deposit-789',
            description: 'ACH deposit',
            kind: 'account',
            linked_transaction_id: null,
            payout_id: null,
            status: 'completed',
            type: 'credit',
            updated_at: '2025-03-07T14:51:44.099Z'
          }
        };

        const result = await handleGraphWebhookEvent(testEvent);
        expect(result).toBeUndefined();
      });
    });

    describe('payout.success', () => {
      it('should handle payout.success event', async () => {
        // Create a transaction first
        const transaction = await IntegrationTransactionRepo.createIntegrationTransaction({
          workspaceId: testWorkspaceId,
          integrationUserId: testIntegrationUserId,
          provider: IntegrationProvider.Graph,
          providerTransactionId: 'payout-123',
          type: 'payout',
          amount: 5000000,
          currency: 'NGN',
          status: 'pending',
          environment: 'production',
          raw: {
            id: 'payout-123',
            amount: 5000000,
            status: 'pending'
          }
        } as any);

        const testEvent = {
          event_type: 'payout.success',
          data: {
            account_id: testIntegrationBankAccount.providerAccountId,
            account_type: 'bank',
            amount: 5000000,
            balance_after: 0,
            balance_before: 5000000,
            card_id: null,
            charge_id: null,
            conversion_id: null,
            created_at: '2025-03-07T14:51:44.099Z',
            currency: 'NGN',
            custom_reference: null,
            deposit_id: null,
            description: 'Payout to bank',
            id: 'payout-123',
            kind: 'payout',
            linked_transaction_id: null,
            object_type: 'transaction',
            organisation_id: 'org-123',
            payout_id: 'payout-123',
            status: 'completed',
            type: 'debit',
            updated_at: '2025-03-07T14:51:44.099Z'
          }
        };

        const result = await handleGraphWebhookEvent(testEvent);

        expect(result).toBeDefined();
        expect(result.event_type).toBe('payout.success');
        expect(result.transaction).toBeDefined();
        expect(result.account).toBeDefined();

        const updatedTransaction = await IntegrationTransactionRepo.getIntegrationTransactionByProviderId('payout-123');
        expect(updatedTransaction?.status).toBe('completed');
      });

      it('should skip sync when no local account found', async () => {
        const testEvent = {
          event_type: 'payout.success',
          data: {
            account_id: 'non-existent-account',
            account_type: 'bank',
            amount: 5000000,
            balance_after: 0,
            balance_before: 5000000,
            card_id: null,
            charge_id: null,
            conversion_id: null,
            created_at: '2025-03-07T14:51:44.099Z',
            currency: 'NGN',
            custom_reference: null,
            deposit_id: null,
            description: 'Payout to bank',
            id: 'payout-456',
            kind: 'payout',
            linked_transaction_id: null,
            object_type: 'transaction',
            organisation_id: 'org-123',
            payout_id: 'payout-456',
            status: 'completed',
            type: 'debit',
            updated_at: '2025-03-07T14:51:44.099Z'
          }
        };

        const result = await handleGraphWebhookEvent(testEvent);
        expect(result).toBeUndefined();
      });

      it('should skip sync when no local transaction found', async () => {
        const testEvent = {
          event_type: 'payout.success',
          data: {
            account_id: testIntegrationBankAccount.providerAccountId,
            account_type: 'bank',
            amount: 5000000,
            balance_after: 0,
            balance_before: 5000000,
            card_id: null,
            charge_id: null,
            conversion_id: null,
            created_at: '2025-03-07T14:51:44.099Z',
            currency: 'NGN',
            custom_reference: null,
            deposit_id: null,
            description: 'Payout to bank',
            id: 'non-existent-payout',
            kind: 'payout',
            linked_transaction_id: null,
            object_type: 'transaction',
            organisation_id: 'org-123',
            payout_id: 'non-existent-payout',
            status: 'completed',
            type: 'debit',
            updated_at: '2025-03-07T14:51:44.099Z'
          }
        };

        const result = await handleGraphWebhookEvent(testEvent);
        expect(result).toBeUndefined();
      });
    });

    describe('payout.failed', () => {
      it('should handle payout.failed event and refund balance', async () => {
        // Create a transaction first
        const transaction = await IntegrationTransactionRepo.createIntegrationTransaction({
          workspaceId: testWorkspaceId,
          integrationUserId: testIntegrationUserId,
          provider: IntegrationProvider.Graph,
          providerTransactionId: 'payout-failed-123',
          type: 'payout',
          amount: 5000000,
          currency: 'NGN',
          status: 'pending',
          environment: 'production',
          raw: {
            id: 'payout-failed-123',
            amount: 5000000,
            status: 'pending'
          }
        } as any);

        const initialBalance = testFinancialAccount.balance;
        const refundAmount = 5000000;

        const testEvent = {
          event_type: 'payout.failed',
          data: {
            account_id: testIntegrationBankAccount.providerAccountId,
            account_type: 'bank',
            amount: refundAmount,
            balance_after: 5000000,
            balance_before: 0,
            card_id: null,
            charge_id: null,
            conversion_id: null,
            created_at: '2025-03-07T14:51:44.099Z',
            currency: 'NGN',
            custom_reference: null,
            deposit_id: null,
            description: 'Payout failed - insufficient funds',
            id: 'payout-failed-123',
            kind: 'payout',
            linked_transaction_id: null,
            object_type: 'transaction',
            organisation_id: 'org-123',
            payout_id: 'payout-failed-123',
            status: 'failed',
            type: 'debit',
            updated_at: '2025-03-07T14:51:44.099Z'
          }
        };

        const result = await handleGraphWebhookEvent(testEvent);

        expect(result).toBeDefined();
        expect(result.event_type).toBe('payout.failed');

        // Verify financial account was refunded
        const updatedFinancialAccount = await FinancialAccountRepo.getFinancialAccountByWorkspaceId(testWorkspaceId);
        expect(updatedFinancialAccount?.balance).toBe(initialBalance + Math.floor(refundAmount / 100));

        const updatedTransaction = await IntegrationTransactionRepo.getIntegrationTransactionByProviderId('payout-failed-123');
        expect(updatedTransaction?.status).toBe('failed');
      });

      it('should handle payout.failed with zero amount', async () => {
        const transaction = await IntegrationTransactionRepo.createIntegrationTransaction({
          workspaceId: testWorkspaceId,
          integrationUserId: testIntegrationUserId,
          provider: IntegrationProvider.Graph,
          providerTransactionId: 'payout-failed-456',
          type: 'payout',
          amount: 0,
          currency: 'NGN',
          status: 'pending',
          environment: 'production',
          raw: {}
        } as any);

        const initialBalance = testFinancialAccount.balance;

        const testEvent = {
          event_type: 'payout.failed',
          data: {
            account_id: testIntegrationBankAccount.providerAccountId,
            account_type: 'bank',
            amount: 0,
            balance_after: 0,
            balance_before: 0,
            card_id: null,
            charge_id: null,
            conversion_id: null,
            created_at: '2025-03-07T14:51:44.099Z',
            currency: 'NGN',
            custom_reference: null,
            deposit_id: null,
            description: 'Payout failed - processing error',
            id: 'payout-failed-456',
            kind: 'payout',
            linked_transaction_id: null,
            object_type: 'transaction',
            organisation_id: 'org-123',
            payout_id: 'payout-failed-456',
            status: 'failed',
            type: 'debit',
            updated_at: '2025-03-07T14:51:44.099Z'
          }
        };

        const result = await handleGraphWebhookEvent(testEvent);

        expect(result).toBeDefined();

        // Verify no refund was made
        const updatedFinancialAccount = await FinancialAccountRepo.getFinancialAccountByWorkspaceId(testWorkspaceId);
        expect(updatedFinancialAccount?.balance).toBe(initialBalance);
      });
    });

    describe('card.transaction', () => {
      it('should handle card.transaction event', async () => {
        const testEvent = {
          event_type: 'card.transaction',
          data: {
            id: 'card-txn-123',
            object_type: 'transaction',
            card_id: testIntegrationCard.providerCardId,
            account_id: null,
            account_type: null,
            kind: 'card',
            deposit_id: null,
            payout_id: null,
            charge_id: 'charge-123',
            linked_transaction_id: null,
            type: 'purchase',
            description: 'Test Merchant purchase',
            currency: 'USD',
            amount: 10000,
            balance_before: 100000,
            balance_after: 90000,
            status: 'completed',
            created_at: '2025-03-07T14:51:44.099Z',
            updated_at: '2025-03-07T14:51:44.099Z',
            card: {
              id: testIntegrationCard.providerCardId,
              holder_id: testIntegrationUserId.toString(),
              holder_type: 'user',
              balance: 90000,
              currency: 'USD',
              brand: 'visa',
              label: 'Test Card Label',
              cardholder_name: 'Test User',
              number_masked: '************1234',
              number: '4111111111111234',
              exp_month: '12',
              exp_year: '2027',
              cvv: '123',
              pin: null,
              billing_address: {
                address_type: 'billing',
                city: 'Lagos',
                country: 'NG',
                line1: '123 Test Street',
                line2: 'Apt 4B',
                postal_code: '100001',
                state: 'Lagos'
              },
              status: 'active',
              created_at: '2025-03-07T14:51:44.099Z',
              updated_at: '2025-03-07T14:51:44.099Z'
            }
          }
        };

        const result = await handleGraphWebhookEvent(testEvent);

        expect(result).toBeDefined();
        expect(result.event_type).toBe('card.transaction');
        expect(result.transaction).toBeDefined();
        expect(result.card).toBeDefined();
        expect(result.workspace).toEqual(testWorkspaceId);

        // Verify transaction was created
        const createdTransaction = await IntegrationTransactionRepo.getIntegrationTransactionByProviderId('card-txn-123');
        expect(createdTransaction).toBeDefined();
      });

      it('should skip sync when no local card found', async () => {
        const testEvent = {
          event_type: 'card.transaction',
          data: {
            id: 'card-txn-456',
            object_type: 'transaction',
            card_id: 'non-existent-card',
            account_id: null,
            account_type: null,
            kind: 'card',
            deposit_id: null,
            payout_id: null,
            charge_id: 'charge-456',
            linked_transaction_id: null,
            type: 'purchase',
            description: 'Test purchase',
            currency: 'USD',
            amount: 10000,
            balance_before: 100000,
            balance_after: 90000,
            status: 'completed',
            created_at: '2025-03-07T14:51:44.099Z',
            updated_at: '2025-03-07T14:51:44.099Z',
            card: {
              id: 'non-existent-card',
              holder_id: 'non-existent-user',
              holder_type: 'user',
              balance: 90000,
              currency: 'USD',
              brand: 'visa',
              label: 'Non-existent Card',
              cardholder_name: 'Non-existent User',
              number_masked: '************0000',
              number: '4111111111110000',
              exp_month: '12',
              exp_year: '2027',
              cvv: '000',
              pin: null,
              billing_address: {
                address_type: 'billing',
                city: 'Lagos',
                country: 'NG',
                line1: '123 Test Street',
                line2: 'Apt 4B',
                postal_code: '100001',
                state: 'Lagos'
              },
              status: 'active',
              created_at: '2025-03-07T14:51:44.099Z',
              updated_at: '2025-03-07T14:51:44.099Z'
            }
          }
        };

        const result = await handleGraphWebhookEvent(testEvent);
        expect(result).toBeUndefined();
      });
    });
  });
});
