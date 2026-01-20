import mongoose from 'mongoose';
import { handleHifiBridgeWebhookEvent, HifiBridgeWebhookEvent } from '../hifi-bridge';
import { IntegrationUserAttributes } from '../../../database/models/integrations/user';
import * as IntegrationUserRepo from '../../../database/repositories/integrations/user';
import * as FinancialAccountRepo from '../../../database/repositories/financial-account';
import { FinancialAccountAttributes } from '../../../database/models/financial-account';
import logger from '../../../utils/logger';
import { IntegrationProvider, IntegrationUserType } from '../../../constants/integrations';
import config from '../../../config/env';

const MONGODB_TEST_URI =
  process.env.MONGODB_TEST_URI ||
  'mongodb+srv://iyanuoluwa938_db_use:e9FMbhOARgfdENmA@cluster0.eaujkah.mongodb.net/levi_aggregator_test?retryWrites=true&w=majority&appName=LeviAggregator';

describe('Hifi Bridge Webhook Integration Tests', () => {
  let testWorkspaceId: mongoose.Types.ObjectId;
  let testIntegrationUserId: mongoose.Types.ObjectId;
  let testIntegrationUser: IntegrationUserAttributes;
  let testFinancialAccount: FinancialAccountAttributes;
  beforeAll(async () => {
    if (mongoose.connection.readyState === 0) {
      try {
        await mongoose.connect(MONGODB_TEST_URI);
      } catch (error: unknown) {
        console.warn(`⚠️ MongoDB connection attempt failed: ${(error as Error).message}`);
        throw error;
      }
    }
  });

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

    testIntegrationUser = await IntegrationUserRepo.createIntegrationUser({
      workspaceId: testWorkspaceId,
      provider: IntegrationProvider.HifiBridge,
      providerUserId: 'provider-user-123',
      userType: IntegrationUserType.Individual,
      email: 'william.yang@hifibridge.com',
      firstName: 'William',
      lastName: 'Yang',
      environment: 'production',
      raw: {
        id: 'provider-user-123',
        name: 'William Yang',
        type: 'individual',
        email: 'william.yang@hifibridge.com',
        wallets: {
          INDIVIDUAL: {
            POLYGON_AMOY: {
              address: '0xa8A642FBA80749318036C97344fC73aE0B64c608'
            },
            ETHEREUM_TESTNET: {
              address: '0x5743Af611b44F0934A7eF0cCE6877879375824D9'
            }
          }
        }
      }
    });
    jest.clearAllMocks();
  });
  describe('handleHifiBridgeWebhookEvent - Router', () => {
    it('should Route to the correct handler based on event type', async () => {
      const testEvent: HifiBridgeWebhookEvent = {
        eventId: 'evt_1957117404034e3ade',
        eventCategory: 'USER',
        eventType: 'USER.STATUS.CREATE',
        eventAction: 'CREATE',
        data: {
          id: testIntegrationUser.providerUserId,
          name: 'William Yang',
          type: 'individual',
          email: testIntegrationUser.email,
          wallets: {
            INDIVIDUAL: {
              POLYGON_AMOY: {
                address: '0xa8A642FBA80749318036C97344fC73aE0B64c608'
              },
              ETHEREUM_TESTNET: {
                address: '0x5743Af611b44F0934A7eF0cCE6877879375824D9'
              }
            }
          }
        },
        createdAt: '2025-03-07T14:51:44.099Z',
        timestamp: '2025-03-07T14:52:00.375Z',
        version: 'v2'
      };

      const result = await handleHifiBridgeWebhookEvent(testEvent);

      expect(result).toBeDefined();
      expect(result.workspace).toEqual(testWorkspaceId);
      expect(result.eventType).toBe(testEvent.eventType);
      expect(result.eventId).toBe(testEvent.eventId);
      expect(result.data.id).toBe(testEvent.data.id);
      expect(result.data.name).toBe(testEvent.data.name);
      expect(result.data.type).toBe(testEvent.data.type);
      expect(result.data.email).toBe(testEvent.data.email);
      expect(result.data.wallets).toEqual(testEvent.data.wallets);
    });
  });

  it('should log warning for unknown event types', async () => {
    const testEvent: HifiBridgeWebhookEvent = {
      eventId: 'evt_1957117404034e3ade',
      eventCategory: 'USER',
      eventType: 'UNKNOWN.EVENT.TYPE',
      eventAction: 'CREATE',
      data: {
        id: testIntegrationUser.providerUserId,
        name: 'William Yang',
        type: 'individual',
        email: testIntegrationUser.email,
        wallets: {
          INDIVIDUAL: {
            POLYGON_AMOY: {
              address: '0xa8A642FBA80749318036C97344fC73aE0B64c608'
            },
            ETHEREUM_TESTNET: {
              address: '0x5743Af611b44F0934A7eF0cCE6877879375824D9'
            }
          }
        }
      },
      createdAt: '2025-03-07T14:51:44.099Z',
      timestamp: '2025-03-07T14:52:00.375Z',
      version: 'v2'
    };

    const result = await handleHifiBridgeWebhookEvent(testEvent);
    expect(result).toBeUndefined();
  });

  it('should handle USER.STATUS.CREATE event', async () => {
    const testEvent: HifiBridgeWebhookEvent = {
      eventId: 'evt_1957117404034e3ade',
      eventCategory: 'USER',
      eventType: 'USER.STATUS.CREATE',
      eventAction: 'CREATE',
      data: {
        id: testIntegrationUser.providerUserId,
        name: 'William Yang',
        type: 'individual',
        email: testIntegrationUser.email,
        wallets: {
          INDIVIDUAL: {
            POLYGON_AMOY: {
              address: '0xa8A642FBA80749318036C97344fC73aE0B64c608'
            },
            ETHEREUM_TESTNET: {
              address: '0x5743Af611b44F0934A7eF0cCE6877879375824D9'
            }
          }
        }
      },
      createdAt: '2025-03-07T14:51:44.099Z',
      timestamp: '2025-03-07T14:52:00.375Z',
      version: 'v2'
    };

    const result = await handleHifiBridgeWebhookEvent(testEvent);

    expect(result).toBeDefined();
    expect(result.workspace).toEqual(testWorkspaceId);
    expect(result.eventType).toBe(testEvent.eventType);
    expect(result.eventId).toBe(testEvent.eventId);
    expect(result.data.id).toBe(testEvent.data.id);
    expect(result.data.name).toBe(testEvent.data.name);
    expect(result.data.type).toBe(testEvent.data.type);
    expect(result.data.email).toBe(testEvent.data.email);
    expect(result.data.wallets).toEqual(testEvent.data.wallets);
  });

  it('should throw error for invalid user data', async () => {
    const testEvent: HifiBridgeWebhookEvent = {
      eventId: 'evt_1957117404034e3ade',
      eventCategory: 'USER',
      eventType: 'USER.STATUS.CREATE',
      eventAction: 'CREATE',
      data: {},
      createdAt: '2025-03-07T14:51:44.099Z',
      timestamp: '2025-03-07T14:52:00.375Z',
      version: 'v2'
    };

    await expect(handleHifiBridgeWebhookEvent(testEvent)).rejects.toThrow(
      `User with provider ID ${testEvent.data.id} not found.`
    );
  });

  it('should handle KYC.DATA.UPDATE event', async () => {
    const testEvent: HifiBridgeWebhookEvent = {
      eventId: 'evt_19571191645da9be1',
      eventCategory: 'KYC',
      eventType: 'KYC.DATA.UPDATE',
      eventAction: 'UPDATE',
      data: {
        userId: testIntegrationUser.providerUserId,
        kycInfo: {
          type: 'individual',
          email: testIntegrationUser.email,
          phone: null,
          idType: null,
          address: {
            city: 'New York',
            country: 'USA',
            postalCode: '12345',
            addressLine1: '123 Main St.',
            stateProvinceRegion: 'NY'
          },
          purpose: null,
          idNumber: null,
          lastName: 'Yang',
          firstName: 'William',
          govIdType: null,
          ipAddress: null,
          middleName: null,
          dateOfBirth: '2000-01-16T00:00:00+00:00',
          govIdNumber: null,
          nationality: null,
          govIdBackUrl: null,
          govIdCountry: null,
          govIdFrontUrl: null,
          lastNameLocal: null,
          countryOfBirth: null,
          firstNameLocal: null,
          middleNameLocal: null,
          additionalIdType: null,
          govIdHandHoldUrl: null,
          supplementaryUrl: null,
          govIdIssuanceDate: null,
          proofOfAddressUrl: null,
          supplementaryInfo: null,
          additionalIdNumber: null,
          proofOfAddressType: null,
          sofEuQuestionnaire: null,
          govIdExpirationDate: null,
          govIdIssuanceAuthority: null,
          productServiceCategory: null,
          taxIdentificationNumber: null
        }
      },
      createdAt: '2025-03-07T14:53:44.443Z',
      timestamp: '2025-03-07T14:54:00.326Z',
      version: 'v2'
    };

    const result = await handleHifiBridgeWebhookEvent(testEvent);

    expect(result).toBeDefined();
    expect(result.workspace).toEqual(testWorkspaceId);
    expect(result.eventType).toBe(testEvent.eventType);
    expect(result.eventId).toBe(testEvent.eventId);
    expect(result.data.userId).toBe(testEvent.data.userId);
    expect(result.data.kycInfo).toEqual(testEvent.data.kycInfo);
  });

  it('should throw error for invalid user in KYC.DATA.UPDATE event', async () => {
    const testEvent: HifiBridgeWebhookEvent = {
      eventId: 'evt_19571191645da9be1',
      eventCategory: 'KYC',
      eventType: 'KYC.DATA.UPDATE',
      eventAction: 'UPDATE',
      data: {
        userId: 'non-existent-user-id',
        kycInfo: {
          type: 'individual',
          email: testIntegrationUser.email,
          phone: null,
          idType: null,
          address: {
            city: 'New York',
            country: 'USA',
            postalCode: '12345',
            addressLine1: '123 Main St.',
            stateProvinceRegion: 'NY'
          },
          purpose: null,
          idNumber: null,
          lastName: 'Yang',
          firstName: 'William',
          govIdType: null,
          ipAddress: null,
          middleName: null,
          dateOfBirth: '2000-01-16T00:00:00+00:00',
          govIdNumber: null,
          nationality: null,
          govIdBackUrl: null,
          govIdCountry: null,
          govIdFrontUrl: null,
          lastNameLocal: null,
          countryOfBirth: null,
          firstNameLocal: null,
          middleNameLocal: null,
          additionalIdType: null,
          govIdHandHoldUrl: null,
          supplementaryUrl: null,
          govIdIssuanceDate: null,
          proofOfAddressUrl: null,
          supplementaryInfo: null,
          additionalIdNumber: null,
          proofOfAddressType: null,
          sofEuQuestionnaire: null,
          govIdExpirationDate: null,
          govIdIssuanceAuthority: null,
          productServiceCategory: null,
          taxIdentificationNumber: null
        }
      },
      createdAt: '2025-03-07T14:53:44.443Z',
      timestamp: '2025-03-07T14:54:00.326Z',
      version: 'v2'
    };
    await expect(handleHifiBridgeWebhookEvent(testEvent)).rejects.toThrow(
      `User with provider ID ${testEvent.data.userId} not found.`
    );
  });

  it('should handle KYC.STATUS.CREATE event', async () => {});
});
