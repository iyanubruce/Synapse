import mongoose from 'mongoose';
import { handleHifiBridgeWebhookEvent, HifiBridgeWebhookEvent } from '../hifi-bridge';
import { IntegrationUserAttributes } from '../../../database/models/integrations/user';
import * as IntegrationUserRepo from '../../../database/repositories/integrations/user';
import * as FinancialAccountRepo from '../../../database/repositories/financial-account';
import { FinancialAccountAttributes } from '../../../database/models/financial-account';
import { IntegrationProvider, IntegrationUserType } from '../../../constants/integrations';
import config from '../../../config/env';
import { logger } from '@sentry/node';

const MONGODB_TEST_URI = config.application.testing.database.mongodb_uri;
const MAX_RETRIES = 5;
const RETRY_DELAY_MS = 1000;

describe('Hifi Bridge Webhook Integration Tests', () => {
  let testWorkspaceId: mongoose.Types.ObjectId;
  let testIntegrationUserId: mongoose.Types.ObjectId;
  let testIntegrationUser: IntegrationUserAttributes;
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

  it('should handle KYC.STATUS.CREATE event', async () => {
    const testEvent: HifiBridgeWebhookEvent = {
      eventId: 'evt_kyc_status_create',
      eventCategory: 'KYC',
      eventType: 'KYC.STATUS.CREATE',
      eventAction: 'CREATE',
      data: {
        userId: testIntegrationUser.providerUserId,
        US: {
          status: 'APPROVED',
          message: 'KYC approved successfully',
          warnings: [],
          limit: {},
          onRamp: {
            USD: {
              ACH: {
                status: 'APPROVED',
                message: '',
                warnings: []
              }
            }
          },
          offRamp: {
            USD: {
              ACH: {
                status: 'APPROVED',
                message: '',
                warnings: []
              }
            }
          }
        }
      },
      createdAt: '2025-03-07T14:55:44.443Z',
      timestamp: '2025-03-07T14:56:00.326Z',
      version: 'v2'
    };

    const initialBalance = testFinancialAccount.balance;
    const result = await handleHifiBridgeWebhookEvent(testEvent);

    expect(result).toBeDefined();
    expect(result.workspace).toEqual(testWorkspaceId);
    expect(result.eventType).toBe(testEvent.eventType);
    expect(result.eventId).toBe(testEvent.eventId);
    expect(result.data.userId).toBe(testEvent.data.userId);
    expect(result.data.US).toEqual(testEvent.data.US);

    // Verify financial account was charged
    const updatedAccount = await FinancialAccountRepo.getFinancialAccountByWorkspaceId(testWorkspaceId);
    const expectedCharge = config.integrations.hifiBridge.charges.kycVerificationCharge / 100;
    expect(updatedAccount?.balance).toBe(initialBalance - expectedCharge);
  });

  it('should throw error for invalid user in KYC.STATUS.CREATE event', async () => {
    const testEvent: HifiBridgeWebhookEvent = {
      eventId: 'evt_kyc_status_create',
      eventCategory: 'KYC',
      eventType: 'KYC.STATUS.CREATE',
      eventAction: 'CREATE',
      data: {
        userId: 'non-existent-user-id',
        US: {
          status: 'APPROVED',
          message: 'KYC approved successfully',
          warnings: [],
          limit: {},
          onRamp: {},
          offRamp: {}
        }
      },
      createdAt: '2025-03-07T14:55:44.443Z',
      timestamp: '2025-03-07T14:56:00.326Z',
      version: 'v2'
    };

    await expect(handleHifiBridgeWebhookEvent(testEvent)).rejects.toThrow(
      `User with provider ID ${testEvent.data.userId} not found.`
    );
  });

  it('should handle KYC_LINK.UPDATE event', async () => {
    const testEvent: HifiBridgeWebhookEvent = {
      eventId: 'evt_kyc_link_update',
      eventCategory: 'KYC_LINK',
      eventType: 'KYC_LINK.UPDATE',
      eventAction: 'UPDATE',
      data: {
        id: 'kyc-link-123',
        rails: ['ACH'],
        valid: true,
        userId: testIntegrationUser.providerUserId,
        userType: 'individual',
        createdAt: '2025-03-07T14:51:44.099Z',
        expiredAt: '2025-03-08T14:51:44.099Z',
        templateId: 'template-123',
        redirectUrl: 'https://example.com/callback',
        sessionToken: 'session-token-123'
      },
      createdAt: '2025-03-07T14:55:44.443Z',
      timestamp: '2025-03-07T14:56:00.326Z',
      version: 'v2'
    };

    const result = await handleHifiBridgeWebhookEvent(testEvent);

    expect(result).toBeDefined();
    expect(result.workspace).toEqual(testWorkspaceId);
    expect(result.eventType).toBe(testEvent.eventType);
    expect(result.eventId).toBe(testEvent.eventId);
    expect(result.data.id).toBe(testEvent.data.id);
    expect(result.data.userId).toBe(testEvent.data.userId);
    expect(result.data.rails).toEqual(testEvent.data.rails);
  });

  it('should throw error for missing userId in KYC_LINK.UPDATE event', async () => {
    const testEvent: HifiBridgeWebhookEvent = {
      eventId: 'evt_kyc_link_update',
      eventCategory: 'KYC_LINK',
      eventType: 'KYC_LINK.UPDATE',
      eventAction: 'UPDATE',
      data: {
        id: 'kyc-link-123',
        rails: ['ACH'],
        valid: true,
        userId: null,
        userType: 'individual',
        createdAt: '2025-03-07T14:51:44.099Z',
        expiredAt: '2025-03-08T14:51:44.099Z',
        templateId: 'template-123',
        redirectUrl: 'https://example.com/callback',
        sessionToken: 'session-token-123'
      },
      createdAt: '2025-03-07T14:55:44.443Z',
      timestamp: '2025-03-07T14:56:00.326Z',
      version: 'v2'
    };

    await expect(handleHifiBridgeWebhookEvent(testEvent)).rejects.toThrow('Missing provider user id on KYC link update event');
  });

  it('should handle WALLET.TRANSFER.CREATE event', async () => {
    const testEvent: HifiBridgeWebhookEvent = {
      eventId: 'evt_wallet_transfer_create',
      eventCategory: 'WALLET',
      eventType: 'WALLET.TRANSFER.CREATE',
      eventAction: 'CREATE',
      data: {
        id: 'transfer-123',
        chain: 'POLYGON_AMOY',
        amount: 100,
        source: {
          user: {
            email: testIntegrationUser.email,
            lastName: 'Yang',
            firstName: 'William',
            businessName: null
          },
          userId: testIntegrationUser.providerUserId,
          walletType: 'INDIVIDUAL',
          walletAddress: '0xa8A642FBA80749318036C97344fC73aE0B64c608'
        },
        status: 'COMPLETED',
        receipt: {
          transactionHash: '0x1234567890abcdef',
          userOpHash: null
        },
        currency: 'USDC',
        requestId: 'req-123',
        updatedAt: '2025-03-07T14:56:00.326Z',
        destination: {
          user: {
            email: 'recipient@example.com',
            lastName: 'Doe',
            firstName: 'John',
            businessName: null
          },
          userId: 'recipient-user-123',
          walletAddress: '0x9876543210fedcba'
        },
        developerFee: null,
        failedReason: null,
        contractAddress: '0xcontract123'
      },
      createdAt: '2025-03-07T14:55:44.443Z',
      timestamp: '2025-03-07T14:56:00.326Z',
      version: 'v2'
    };

    const result = await handleHifiBridgeWebhookEvent(testEvent);

    expect(result).toBeDefined();
    expect(result.workspace).toEqual(testWorkspaceId);
    expect(result.eventType).toBe(testEvent.eventType);
    expect(result.eventId).toBe(testEvent.eventId);
    expect(result.data.id).toBe(testEvent.data.id);
    expect(result.data.status).toBe(testEvent.data.status);
  });

  it('should throw error for missing userId in WALLET.TRANSFER.CREATE event', async () => {
    const testEvent: HifiBridgeWebhookEvent = {
      eventId: 'evt_wallet_transfer_create',
      eventCategory: 'WALLET',
      eventType: 'WALLET.TRANSFER.CREATE',
      eventAction: 'CREATE',
      data: {
        id: 'transfer-123',
        chain: 'POLYGON_AMOY',
        amount: 100,
        source: {
          user: {
            email: 'test@example.com',
            lastName: 'Yang',
            firstName: 'William',
            businessName: null
          },
          userId: null,
          walletType: 'INDIVIDUAL',
          walletAddress: '0xa8A642FBA80749318036C97344fC73aE0B64c608'
        },
        status: 'COMPLETED',
        receipt: {
          transactionHash: '0x1234567890abcdef',
          userOpHash: null
        },
        currency: 'USDC',
        requestId: 'req-123',
        updatedAt: '2025-03-07T14:56:00.326Z',
        destination: {
          user: {
            email: 'recipient@example.com',
            lastName: 'Doe',
            firstName: 'John',
            businessName: null
          },
          userId: 'recipient-user-123',
          walletAddress: '0x9876543210fedcba'
        },
        developerFee: null,
        failedReason: null,
        contractAddress: '0xcontract123'
      },
      createdAt: '2025-03-07T14:55:44.443Z',
      timestamp: '2025-03-07T14:56:00.326Z',
      version: 'v2'
    };

    await expect(handleHifiBridgeWebhookEvent(testEvent)).rejects.toThrow('Missing provider user id on transfer event');
  });

  it('should handle WALLET.BRIDGE.CREATE event', async () => {
    const testEvent: HifiBridgeWebhookEvent = {
      eventId: 'evt_wallet_bridge_create',
      eventCategory: 'WALLET',
      eventType: 'WALLET.BRIDGE.CREATE',
      eventAction: 'CREATE',
      data: {
        transferType: 'WALLET.BRIDGE',
        transferDetails: {
          id: 'bridge-123',
          fee: 1,
          amount: 100,
          source: {
            chain: 'POLYGON_AMOY',
            userId: testIntegrationUser.providerUserId,
            currency: 'USDC',
            walletAddress: '0xa8A642FBA80749318036C97344fC73aE0B64c608'
          },
          status: 'COMPLETED',
          createdAt: '2025-03-07T14:55:44.443Z',
          requestId: 'req-123',
          updatedAt: '2025-03-07T14:56:00.326Z',
          destination: {
            chain: 'ETHEREUM_TESTNET',
            userId: testIntegrationUser.providerUserId,
            currency: 'USDC',
            walletAddress: '0x5743Af611b44F0934A7eF0cCE6877879375824D9'
          },
          failedReason: null,
          quoteInformation: {
            rate: '1',
            railFee: {
              amount: '1',
              currency: 'USDC'
            },
            sendNet: {
              amount: '100',
              currency: 'USDC'
            },
            expiresAt: '2025-03-07T15:00:00.000Z',
            sendGross: {
              amount: '101',
              currency: 'USDC'
            },
            receiveNet: {
              amount: '100',
              currency: 'USDC'
            },
            receiveGross: {
              amount: '100',
              currency: 'USDC'
            }
          }
        }
      },
      createdAt: '2025-03-07T14:55:44.443Z',
      timestamp: '2025-03-07T14:56:00.326Z',
      version: 'v2'
    };

    const result = await handleHifiBridgeWebhookEvent(testEvent);

    expect(result).toBeDefined();
    expect(result.workspace).toEqual(testWorkspaceId);
    expect(result.eventType).toBe(testEvent.eventType);
    expect(result.eventId).toBe(testEvent.eventId);
    expect(result.data.transferType).toBe('WALLET.BRIDGE');
    expect(result.data.transferDetails.status).toBe('COMPLETED');
  });

  it('should handle WALLET.TOKEN.BALANCE.UPDATE event', async () => {
    const testEvent: HifiBridgeWebhookEvent = {
      eventId: 'evt_wallet_balance_update',
      eventCategory: 'WALLET',
      eventType: 'WALLET.TOKEN.BALANCE.UPDATE',
      eventAction: 'UPDATE',
      data: {
        id: 'balance-update-123',
        userId: testIntegrationUser.providerUserId,
        wallet: {
          id: 'wallet-123',
          chain: 'POLYGON_AMOY',
          address: '0xa8A642FBA80749318036C97344fC73aE0B64c608',
          walletType: 'INDIVIDUAL'
        },
        transaction: {
          type: 'TRANSFER',
          chain: 'POLYGON_AMOY',
          amount: '100',
          status: 'COMPLETED',
          currency: 'USDC',
          rawAmount: '100000000',
          unitAmount: '100',
          sourceAddress: '0xsource123',
          contractAddress: '0xcontract123',
          transactionHash: '0x1234567890abcdef',
          destinationAddress: '0xa8A642FBA80749318036C97344fC73aE0B64c608'
        }
      },
      createdAt: '2025-03-07T14:55:44.443Z',
      timestamp: '2025-03-07T14:56:00.326Z',
      version: 'v2'
    };

    const result = await handleHifiBridgeWebhookEvent(testEvent);

    expect(result).toBeDefined();
    expect(result.workspace).toEqual(testWorkspaceId);
    expect(result.eventType).toBe(testEvent.eventType);
    expect(result.eventId).toBe(testEvent.eventId);
    expect(result.data.userId).toBe(testEvent.data.userId);
    expect(result.data.transaction.status).toBe('COMPLETED');
  });

  it('should handle ACCOUNT.ONRAMP.CREATE event', async () => {
    const testEvent: HifiBridgeWebhookEvent = {
      eventId: 'evt_account_onramp_create',
      eventCategory: 'ACCOUNT',
      eventType: 'ACCOUNT.ONRAMP.CREATE',
      eventAction: 'CREATE',
      data: {
        rail: {
          currency: 'USD',
          railType: 'ACH',
          paymentRail: 'ACH'
        },
        userId: testIntegrationUser.providerUserId,
        bankName: 'Test Bank',
        accountId: 'acc-123',
        accountType: 'CHECKING',
        accountNumber: '****1234',
        routingNumber: '021000021'
      },
      createdAt: '2025-03-07T14:55:44.443Z',
      timestamp: '2025-03-07T14:56:00.326Z',
      version: 'v2'
    };

    const result = await handleHifiBridgeWebhookEvent(testEvent);

    expect(result).toBeDefined();
    expect(result.workspace).toEqual(testWorkspaceId);
    expect(result.eventType).toBe(testEvent.eventType);
    expect(result.eventId).toBe(testEvent.eventId);
    expect(result.data.accountId).toBe(testEvent.data.accountId);
    expect(result.data.bankName).toBe(testEvent.data.bankName);
  });

  it('should handle ACCOUNT.OFFRAMP.CREATE event', async () => {
    const testEvent: HifiBridgeWebhookEvent = {
      eventId: 'evt_account_offramp_create',
      eventCategory: 'ACCOUNT',
      eventType: 'ACCOUNT.OFFRAMP.CREATE',
      eventAction: 'CREATE',
      data: {
        iban: null,
        rail: {
          currency: 'USD',
          railType: 'ACH',
          paymentRail: 'ACH'
        },
        userId: testIntegrationUser.providerUserId,
        bankName: 'Test Bank',
        currency: 'USD',
        accountId: 'acc-offramp-123',
        accountType: 'CHECKING',
        bankCountry: 'US',
        accountNumber: '****5678',
        routingNumber: '021000021',
        beneficiaryCity: 'New York',
        accountOwnerName: 'William Yang',
        accountOwnerType: 'INDIVIDUAL',
        beneficiaryState: 'NY',
        beneficiaryCountry: 'US',
        beneficiaryPostalCode: '10001',
        beneficiaryStreetLine1: '123 Main St',
        beneficiaryStreetLine2: null,
        businessIdentifierCode: null
      },
      createdAt: '2025-03-07T14:55:44.443Z',
      timestamp: '2025-03-07T14:56:00.326Z',
      version: 'v2'
    };

    const result = await handleHifiBridgeWebhookEvent(testEvent);

    expect(result).toBeDefined();
    expect(result.workspace).toEqual(testWorkspaceId);
    expect(result.eventType).toBe(testEvent.eventType);
    expect(result.eventId).toBe(testEvent.eventId);
    expect(result.data.accountId).toBe(testEvent.data.accountId);
    expect(result.data.accountOwnerName).toBe(testEvent.data.accountOwnerName);
  });

  it('should handle ACCOUNT.VIRTUAL_ACCOUNT.CREATE event', async () => {
    const testEvent: HifiBridgeWebhookEvent = {
      eventId: 'evt_virtual_account_create',
      eventCategory: 'ACCOUNT',
      eventType: 'ACCOUNT.VIRTUAL_ACCOUNT.CREATE',
      eventAction: 'CREATE',
      data: {
        userId: testIntegrationUser.providerUserId,
        railStatus: 'ACTIVE',
        paymentRails: ['ACH'],
        microDeposits: { data: [], count: 0 },
        sourceCurrency: 'USD',
        destinationChain: 'POLYGON_AMOY',
        virtualAccountId: 'va-123',
        depositInstructions: {
          bankName: 'Virtual Bank',
          bankAddress: '456 Virtual St, NY',
          beneficiary: {
            name: 'William Yang',
            address: '123 Main St, NY'
          },
          accountNumber: '1234567890',
          routingNumber: '021000021'
        },
        destinationCurrency: 'USDC',
        destinationWalletAddress: '0xa8A642FBA80749318036C97344fC73aE0B64c608'
      },
      createdAt: '2025-03-07T14:55:44.443Z',
      timestamp: '2025-03-07T14:56:00.326Z',
      version: 'v2'
    };

    const result = await handleHifiBridgeWebhookEvent(testEvent);

    expect(result).toBeDefined();
    expect(result.workspace).toEqual(testWorkspaceId);
    expect(result.eventType).toBe(testEvent.eventType);
    expect(result.eventId).toBe(testEvent.eventId);
    expect(result.data.virtualAccountId).toBe(testEvent.data.virtualAccountId);
    expect(result.data.railStatus).toBe('ACTIVE');
  });

  it('should handle ONRAMP.CREATE event', async () => {
    const testEvent: HifiBridgeWebhookEvent = {
      eventId: 'evt_onramp_create',
      eventCategory: 'ONRAMP',
      eventType: 'ONRAMP.CREATE',
      eventAction: 'CREATE',
      data: {
        transferType: 'ONRAMP',
        transferDetails: {
          id: 'onramp-123',
          source: {
            user: {
              email: testIntegrationUser.email,
              lastName: 'Yang',
              firstName: 'William',
              businessName: null
            },
            amount: 100,
            userId: testIntegrationUser.providerUserId,
            currency: 'USD',
            accountId: 'acc-123'
          },
          status: 'COMPLETED',
          receipt: {
            transactionHash: '0x1234567890abcdef'
          },
          createdAt: '2025-03-07T14:55:44.443Z',
          requestId: 'req-onramp-123',
          updatedAt: '2025-03-07T14:56:00.326Z',
          destination: {
            user: {
              email: testIntegrationUser.email,
              lastName: 'Yang',
              firstName: 'William',
              businessName: null
            },
            chain: 'POLYGON_AMOY',
            amount: 100,
            userId: testIntegrationUser.providerUserId,
            currency: 'USDC',
            walletAddress: '0xa8A642FBA80749318036C97344fC73aE0B64c608'
          },
          developerFee: null,
          failedReason: null,
          quoteInformation: null
        }
      },
      createdAt: '2025-03-07T14:55:44.443Z',
      timestamp: '2025-03-07T14:56:00.326Z',
      version: 'v2'
    };

    const result = await handleHifiBridgeWebhookEvent(testEvent);

    expect(result).toBeDefined();
    expect(result.workspace).toEqual(testWorkspaceId);
    expect(result.eventType).toBe(testEvent.eventType);
    expect(result.eventId).toBe(testEvent.eventId);
    expect(result.data.transferType).toBe('ONRAMP');
    expect(result.data.transferDetails.status).toBe('COMPLETED');
  });

  it('should throw error for missing userId in ONRAMP.CREATE event', async () => {
    const testEvent: HifiBridgeWebhookEvent = {
      eventId: 'evt_onramp_create',
      eventCategory: 'ONRAMP',
      eventType: 'ONRAMP.CREATE',
      eventAction: 'CREATE',
      data: {
        transferType: 'ONRAMP',
        transferDetails: {
          id: 'onramp-123',
          source: {
            user: {
              email: 'test@example.com',
              lastName: 'Yang',
              firstName: 'William',
              businessName: null
            },
            amount: 100,
            userId: null,
            currency: 'USD',
            accountId: 'acc-123'
          },
          status: 'COMPLETED',
          receipt: {
            transactionHash: '0x1234567890abcdef'
          },
          createdAt: '2025-03-07T14:55:44.443Z',
          requestId: 'req-onramp-123',
          updatedAt: '2025-03-07T14:56:00.326Z',
          destination: {
            user: {
              email: 'test@example.com',
              lastName: 'Yang',
              firstName: 'William',
              businessName: null
            },
            chain: 'POLYGON_AMOY',
            amount: null,
            userId: null,
            currency: 'USDC',
            walletAddress: null
          },
          developerFee: null,
          failedReason: null,
          quoteInformation: null
        }
      },
      createdAt: '2025-03-07T14:55:44.443Z',
      timestamp: '2025-03-07T14:56:00.326Z',
      version: 'v2'
    };

    await expect(handleHifiBridgeWebhookEvent(testEvent)).rejects.toThrow('Missing provider user id on onramp event');
  });

  it('should handle OFFRAMP.CREATE event', async () => {
    const testEvent: HifiBridgeWebhookEvent = {
      eventId: 'evt_offramp_create',
      eventCategory: 'OFFRAMP',
      eventType: 'OFFRAMP.CREATE',
      eventAction: 'CREATE',
      data: {
        transferType: 'OFFRAMP',
        transferDetails: {
          id: 'offramp-123',
          source: {
            user: {
              email: testIntegrationUser.email,
              lastName: 'Yang',
              firstName: 'William',
              businessName: null
            },
            chain: 'POLYGON_AMOY',
            amount: 100,
            userId: testIntegrationUser.providerUserId,
            currency: 'USDC',
            walletAddress: '0xa8A642FBA80749318036C97344fC73aE0B64c608'
          },
          status: 'COMPLETED',
          receipt: {
            transactionHash: '0x1234567890abcdef'
          },
          createdAt: '2025-03-07T14:55:44.443Z',
          requestId: 'req-offramp-123',
          updatedAt: '2025-03-07T14:56:00.326Z',
          destination: {
            user: {
              email: testIntegrationUser.email,
              lastName: 'Yang',
              firstName: 'William',
              businessName: null
            },
            amount: 100,
            userId: testIntegrationUser.providerUserId,
            currency: 'USD',
            accountId: 'acc-123'
          },
          developerFee: null,
          failedReason: null,
          transactionHash: '0x1234567890abcdef',
          quoteInformation: null
        }
      },
      createdAt: '2025-03-07T14:55:44.443Z',
      timestamp: '2025-03-07T14:56:00.326Z',
      version: 'v2'
    };

    const result = await handleHifiBridgeWebhookEvent(testEvent);

    expect(result).toBeDefined();
    expect(result.workspace).toEqual(testWorkspaceId);
    expect(result.eventType).toBe(testEvent.eventType);
    expect(result.eventId).toBe(testEvent.eventId);
    expect(result.data.transferType).toBe('OFFRAMP');
    expect(result.data.transferDetails.status).toBe('COMPLETED');
  });

  it('should throw error for missing userId in OFFRAMP.CREATE event', async () => {
    const testEvent: HifiBridgeWebhookEvent = {
      eventId: 'evt_offramp_create',
      eventCategory: 'OFFRAMP',
      eventType: 'OFFRAMP.CREATE',
      eventAction: 'CREATE',
      data: {
        transferType: 'OFFRAMP',
        transferDetails: {
          id: 'offramp-123',
          source: {
            user: {
              email: 'test@example.com',
              lastName: 'Yang',
              firstName: 'William',
              businessName: null
            },
            chain: 'POLYGON_AMOY',
            amount: 100,
            userId: null,
            currency: 'USDC',
            walletAddress: '0xa8A642FBA80749318036C97344fC73aE0B64c608'
          },
          status: 'COMPLETED',
          receipt: {
            transactionHash: '0x1234567890abcdef'
          },
          createdAt: '2025-03-07T14:55:44.443Z',
          requestId: 'req-offramp-123',
          updatedAt: '2025-03-07T14:56:00.326Z',
          destination: {
            user: {
              email: 'test@example.com',
              lastName: 'Yang',
              firstName: 'William',
              businessName: null
            },
            amount: 100,
            userId: null,
            currency: 'USD',
            accountId: 'acc-123'
          },
          developerFee: null,
          failedReason: null,
          transactionHash: '0x1234567890abcdef',
          quoteInformation: null
        }
      },
      createdAt: '2025-03-07T14:55:44.443Z',
      timestamp: '2025-03-07T14:56:00.326Z',
      version: 'v2'
    };

    await expect(handleHifiBridgeWebhookEvent(testEvent)).rejects.toThrow('Missing provider user id on offramp event');
  });
});
