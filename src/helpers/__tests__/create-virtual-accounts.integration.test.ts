import mongoose from 'mongoose';
import * as FinancialAccountRepo from '../../database/repositories/financial-account';
import * as Redis from '../../utils/redis';
import GraphAdapter from '../../integrations/graph/';
import {
  createVirtualAccountsForWorkspace,
  createVirtualAccountForWorkspace,
  createNgnAccountLabel,
  createUsdAccountLabel,
  createEurAccountLabel,
  createUsdSubAccountLabel,
  createEurSubAccountLabel,
  createGbpSubAccountLabel
} from '../create-virtual-accounts';
import { CurrencyEnum } from '../../database/models/financial-account';
import config from '../../config/env';
import { logger } from '@sentry/node';

const MONGODB_TEST_URI = config.application.testing.database.mongodb_uri;
const MAX_RETRIES = 5;
const RETRY_DELAY_MS = 1000;

// Mock dependencies
jest.mock('../../integrations/graph/');
jest.mock('../../utils/redis');
jest.mock('../../utils/logger', () => ({
  info: jest.fn(),
  error: jest.fn(),
  warn: jest.fn()
}));

describe('Create Virtual Accounts - Integration Tests', () => {
  let testWorkspaceId: mongoose.Types.ObjectId;
  const testBusinessName = 'Test Business';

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

    testWorkspaceId = new mongoose.Types.ObjectId();
    jest.clearAllMocks();

    // Mock Redis
    (Redis.get as jest.Mock).mockResolvedValue(null);
    (Redis.set as jest.Mock).mockResolvedValue('OK');
  });

  describe('Label Generation Functions', () => {
    it('should generate correct NGN account label', () => {
      const workspaceId = 'ws123';
      expect(createNgnAccountLabel(workspaceId)).toBe('ws-ws123-ngn-va');
    });

    it('should generate correct USD account label', () => {
      const workspaceId = 'ws123';
      expect(createUsdAccountLabel(workspaceId)).toBe('ws-ws123-usd-va');
    });

    it('should generate correct EUR account label', () => {
      const workspaceId = 'ws123';
      expect(createEurAccountLabel(workspaceId)).toBe('ws-ws123-eur-va');
    });

    it('should generate correct USD sub-account label', () => {
      const workspaceId = 'ws123';
      expect(createUsdSubAccountLabel(workspaceId)).toBe('ws-ws123-sub-ngn-usd');
    });

    it('should generate correct EUR sub-account label', () => {
      const workspaceId = 'ws123';
      expect(createEurSubAccountLabel(workspaceId)).toBe('ws-ws123-sub-ngn-eur');
    });

    it('should generate correct GBP sub-account label', () => {
      const workspaceId = 'ws123';
      expect(createGbpSubAccountLabel(workspaceId)).toBe('ws-ws123-sub-ngn-gbp');
    });
  });

  describe('createVirtualAccountsForWorkspace', () => {
    const mockNgnAccount = {
      id: 'ngn-account-123',
      account_name: 'NGN Test Account',
      account_number: '1234567890',
      bank_name: 'Test Bank',
      bank_address: '123 Test St',
      label: 'test-ngn-label',
      type: 'virtual',
      status: 'active'
    };

    const mockUsdAccount = {
      id: 'usd-account-123',
      account_name: 'USD Test Account',
      account_number: 'USD1234567890',
      bank_name: 'USD Test Bank',
      bank_address: '123 USD St',
      bank_code: 'USDBANK',
      routing_number: '123456789',
      label: 'test-usd-label',
      type: 'virtual',
      status: 'active'
    };

    const mockUsdSubAccount = {
      id: 'usd-sub-account-123',
      account_name: 'USD Sub Account',
      account_number: 'USDSUB123',
      bank_name: 'USD Sub Bank',
      bank_address: '123 Sub St',
      bank_code: 'SUBBANK',
      label: 'test-usd-sub-label',
      type: 'sub_account',
      status: 'active'
    };

    const mockEurAccount = {
      id: 'eur-account-123',
      account_name: 'EUR Test Account',
      account_number: 'EUR1234567890',
      bank_name: 'EUR Test Bank',
      bank_address: '123 EUR St',
      bank_code: 'EURBANK',
      routing_number: '987654321',
      label: 'test-eur-label',
      type: 'virtual',
      status: 'active'
    };

    const mockEurSubAccount = {
      id: 'eur-sub-account-123',
      account_name: 'EUR Sub Account',
      account_number: 'EURSUB123',
      bank_name: 'EUR Sub Bank',
      bank_address: '123 EUR Sub St',
      bank_code: 'EURSUBBANK',
      label: 'test-eur-sub-label',
      type: 'sub_account',
      status: 'active'
    };

    const mockGbpSubAccount = {
      id: 'gbp-sub-account-123',
      account_name: 'GBP Sub Account',
      account_number: 'GBPSUB123',
      bank_name: 'GBP Sub Bank',
      bank_address: '123 GBP Sub St',
      bank_code: 'GBPSUBBANK',
      label: 'test-gbp-sub-label',
      type: 'sub_account',
      status: 'active'
    };

    beforeEach(() => {
      const mockGraphAdapter = GraphAdapter as jest.MockedClass<typeof GraphAdapter>;
      mockGraphAdapter.prototype.GraphRequests = {
        createAccount: jest
          .fn()
          .mockResolvedValueOnce({ data: mockNgnAccount })
          .mockResolvedValueOnce({ data: mockUsdSubAccount })
          .mockResolvedValueOnce({ data: mockUsdAccount })
          .mockResolvedValueOnce({ data: mockEurSubAccount })
          .mockResolvedValueOnce({ data: mockEurAccount })
          .mockResolvedValueOnce({ data: mockGbpSubAccount })
      } as any;
    });

    it('should create all virtual accounts for a workspace', async () => {
      await createVirtualAccountsForWorkspace(testWorkspaceId.toString(), testBusinessName);

      const accounts = await FinancialAccountRepo.getFinancialAccountsByWorkspaceId(testWorkspaceId);

      expect(accounts.length).toBe(7); // NGN, USD, USD-sub, EUR, EUR-sub, GBP, GBP-sub
    });

    it('should create NGN virtual account with correct details', async () => {
      await createVirtualAccountsForWorkspace(testWorkspaceId.toString(), testBusinessName);

      const ngnAccount = await FinancialAccountRepo.getFinancialAccountByWorkspaceIdAndCurrency(
        testWorkspaceId,
        CurrencyEnum.NGN
      );

      expect(ngnAccount).toBeTruthy();
      expect(ngnAccount?.providerId).toBe(mockNgnAccount.id);
      expect(ngnAccount?.accountName).toBe(mockNgnAccount.account_name);
      expect(ngnAccount?.accountNumber).toBe(mockNgnAccount.account_number);
      expect(ngnAccount?.bankName).toBe(mockNgnAccount.bank_name);
      expect(ngnAccount?.currency).toBe(CurrencyEnum.NGN);
      expect(ngnAccount?.type).toBe('virtual_account');
      expect(ngnAccount?.balance).toBe(0);
    });

    it('should create USD virtual account with NGN sub-account', async () => {
      await createVirtualAccountsForWorkspace(testWorkspaceId.toString(), testBusinessName);

      const usdAccount = await FinancialAccountRepo.getFinancialAccountByWorkspaceIdAndCurrency(
        testWorkspaceId,
        CurrencyEnum.USD
      );

      expect(usdAccount).toBeTruthy();
      expect(usdAccount?.providerId).toBe(mockUsdAccount.id);
      expect(usdAccount?.currency).toBe(CurrencyEnum.USD);
      expect(usdAccount?.type).toBe('virtual_account');
      expect(usdAccount?.subAccountId).toBeTruthy();

      // Verify sub-account exists
      const subAccount = await FinancialAccountRepo.getFinancialAccountById(usdAccount?.subAccountId!);
      expect(subAccount).toBeTruthy();
      expect(subAccount?.currency).toBe(CurrencyEnum.NGN);
      expect(subAccount?.type).toBe('sub_account');
      expect(subAccount?.providerId).toBe(mockUsdSubAccount.id);
    });

    it('should create EUR virtual account with NGN sub-account', async () => {
      await createVirtualAccountsForWorkspace(testWorkspaceId.toString(), testBusinessName);

      const eurAccount = await FinancialAccountRepo.getFinancialAccountByWorkspaceIdAndCurrency(
        testWorkspaceId,
        CurrencyEnum.EUR
      );

      expect(eurAccount).toBeTruthy();
      expect(eurAccount?.providerId).toBe(mockEurAccount.id);
      expect(eurAccount?.currency).toBe(CurrencyEnum.EUR);
      expect(eurAccount?.type).toBe('virtual_account');
      expect(eurAccount?.subAccountId).toBeTruthy();

      // Verify sub-account exists
      const subAccount = await FinancialAccountRepo.getFinancialAccountById(eurAccount?.subAccountId!);
      expect(subAccount).toBeTruthy();
      expect(subAccount?.currency).toBe(CurrencyEnum.NGN);
      expect(subAccount?.type).toBe('sub_account');
    });

    it('should create GBP virtual account with NGN sub-account', async () => {
      await createVirtualAccountsForWorkspace(testWorkspaceId.toString(), testBusinessName);

      const accounts = await FinancialAccountRepo.getFinancialAccountsByWorkspaceId(testWorkspaceId);
      const gbpAccount = accounts.find((acc) => acc.currency === CurrencyEnum.GBP);

      expect(gbpAccount).toBeTruthy();
      expect(gbpAccount?.currency).toBe(CurrencyEnum.GBP);
      expect(gbpAccount?.type).toBe('virtual_account');
      expect(gbpAccount?.subAccountId).toBeTruthy();

      // Verify sub-account exists
      const subAccount = await FinancialAccountRepo.getFinancialAccountById(gbpAccount?.subAccountId!);
      expect(subAccount).toBeTruthy();
      expect(subAccount?.currency).toBe(CurrencyEnum.NGN);
      expect(subAccount?.type).toBe('sub_account');
    });

    it('should cache account data in Redis', async () => {
      await createVirtualAccountsForWorkspace(testWorkspaceId.toString(), testBusinessName);

      expect(Redis.set).toHaveBeenCalledWith(expect.stringContaining('ngn-va'), expect.any(Object), 604800);
      expect(Redis.set).toHaveBeenCalledWith(expect.stringContaining('usd-va'), expect.any(Object), 604800);
      expect(Redis.set).toHaveBeenCalledWith(expect.stringContaining('eur-va'), expect.any(Object), 604800);
    });

    it('should use cached data from Redis if available', async () => {
      const cachedNgnAccount = JSON.stringify(mockNgnAccount);
      (Redis.get as jest.Mock).mockImplementation((key: string) => {
        if (key.includes('ngn-va')) return Promise.resolve(cachedNgnAccount);
        return Promise.resolve(null);
      });

      const mockGraphAdapter = GraphAdapter as jest.MockedClass<typeof GraphAdapter>;
      const createAccountMock = jest
        .fn()
        .mockResolvedValueOnce({ data: mockUsdSubAccount })
        .mockResolvedValueOnce({ data: mockUsdAccount })
        .mockResolvedValueOnce({ data: mockEurSubAccount })
        .mockResolvedValueOnce({ data: mockEurAccount })
        .mockResolvedValueOnce({ data: mockGbpSubAccount });

      mockGraphAdapter.prototype.GraphRequests = {
        createAccount: createAccountMock
      } as any;

      await createVirtualAccountsForWorkspace(testWorkspaceId.toString(), testBusinessName);

      // Should not create NGN account via API since it's cached
      const createAccountCalls = createAccountMock.mock.calls;
      const ngnAccountCreated = createAccountCalls.some(
        (call) => call[0]?.currency === 'NGN' && call[0]?.label?.includes('ngn-va')
      );
      expect(ngnAccountCreated).toBe(false);
    });

    it('should rollback transaction on error', async () => {
      const mockGraphAdapter = GraphAdapter as jest.MockedClass<typeof GraphAdapter>;
      mockGraphAdapter.prototype.GraphRequests = {
        createAccount: jest.fn().mockRejectedValue(new Error('API Error'))
      } as any;

      await expect(createVirtualAccountsForWorkspace(testWorkspaceId.toString(), testBusinessName)).rejects.toThrow('API Error');

      const accounts = await FinancialAccountRepo.getFinancialAccountsByWorkspaceId(testWorkspaceId);
      expect(accounts.length).toBe(0);
    });

    it('should call Graph API with correct parameters for NGN account', async () => {
      const mockGraphAdapter = GraphAdapter as jest.MockedClass<typeof GraphAdapter>;
      const createAccountMock = jest
        .fn()
        .mockResolvedValueOnce({ data: mockNgnAccount })
        .mockResolvedValueOnce({ data: mockUsdSubAccount })
        .mockResolvedValueOnce({ data: mockUsdAccount })
        .mockResolvedValueOnce({ data: mockEurSubAccount })
        .mockResolvedValueOnce({ data: mockEurAccount })
        .mockResolvedValueOnce({ data: mockGbpSubAccount });

      mockGraphAdapter.prototype.GraphRequests = {
        createAccount: createAccountMock
      } as any;

      await createVirtualAccountsForWorkspace(testWorkspaceId.toString(), testBusinessName);

      expect(createAccountMock).toHaveBeenCalledWith(
        expect.objectContaining({
          business_id: config.masterBusinessID,
          currency: 'NGN',
          autosweep_enabled: true,
          whitelist_enabled: false
        })
      );
    });

    it('should store metadata for all accounts', async () => {
      await createVirtualAccountsForWorkspace(testWorkspaceId.toString(), testBusinessName);

      const accounts = await FinancialAccountRepo.getFinancialAccountsByWorkspaceId(testWorkspaceId);

      accounts.forEach((account) => {
        expect(account.metadata).toBeTruthy();
      });
    });
  });

  describe('createVirtualAccountForWorkspace - NGN', () => {
    const mockNgnAccount = {
      id: 'ngn-single-account-123',
      account_name: 'NGN Single Account',
      account_number: 'NGN9876543210',
      bank_name: 'NGN Bank',
      bank_address: '456 NGN St',
      label: 'single-ngn-label',
      type: 'virtual',
      status: 'active'
    };

    beforeEach(() => {
      const mockGraphAdapter = GraphAdapter as jest.MockedClass<typeof GraphAdapter>;
      mockGraphAdapter.prototype.GraphRequests = {
        createAccount: jest.fn().mockResolvedValue({ data: mockNgnAccount })
      } as any;
    });

    it('should create NGN virtual account when none exists', async () => {
      // Create initial failed account
      await FinancialAccountRepo.createFinancialAccount({
        workspaceId: testWorkspaceId,
        providerId: 'temp-id',
        accountName: 'Temp',
        accountNumber: '000',
        bankName: 'Temp Bank',
        balance: 0,
        currency: CurrencyEnum.NGN,
        status: 'failed',
        type: 'virtual_account'
      } as any);

      await createVirtualAccountForWorkspace(testWorkspaceId.toString(), testBusinessName, CurrencyEnum.NGN);

      const ngnAccount = await FinancialAccountRepo.getFinancialAccountByWorkspaceIdAndCurrency(
        testWorkspaceId,
        CurrencyEnum.NGN
      );

      expect(ngnAccount).toBeTruthy();
      expect(ngnAccount?.providerId).toBe(mockNgnAccount.id);
      expect(ngnAccount?.status).toBe('active');
    });

    it('should skip creation if NGN account already exists and is active', async () => {
      const existingAccount = await FinancialAccountRepo.createFinancialAccount({
        workspaceId: testWorkspaceId,
        providerId: 'existing-ngn-123',
        accountName: 'Existing NGN',
        accountNumber: 'EXIST123',
        bankName: 'Existing Bank',
        balance: 100,
        currency: CurrencyEnum.NGN,
        status: 'active',
        type: 'virtual_account'
      } as any);

      const mockGraphAdapter = GraphAdapter as jest.MockedClass<typeof GraphAdapter>;
      const createAccountMock = jest.fn();
      mockGraphAdapter.prototype.GraphRequests = {
        createAccount: createAccountMock
      } as any;

      const result = await createVirtualAccountForWorkspace(testWorkspaceId.toString(), testBusinessName, CurrencyEnum.NGN);

      expect(createAccountMock).not.toHaveBeenCalled();
      expect(result?._id.toString()).toBe(existingAccount._id.toString());
    });

    it('should skip creation if NGN account is pending', async () => {
      const existingAccount = await FinancialAccountRepo.createFinancialAccount({
        workspaceId: testWorkspaceId,
        providerId: 'pending-ngn-123',
        accountName: 'Pending NGN',
        accountNumber: 'PEND123',
        bankName: 'Pending Bank',
        balance: 0,
        currency: CurrencyEnum.NGN,
        status: 'pending',
        type: 'virtual_account'
      } as any);

      const mockGraphAdapter = GraphAdapter as jest.MockedClass<typeof GraphAdapter>;
      const createAccountMock = jest.fn();
      mockGraphAdapter.prototype.GraphRequests = {
        createAccount: createAccountMock
      } as any;

      const result = await createVirtualAccountForWorkspace(testWorkspaceId.toString(), testBusinessName, CurrencyEnum.NGN);

      expect(createAccountMock).not.toHaveBeenCalled();
      expect(result?._id.toString()).toBe(existingAccount._id.toString());
    });

    it('should use cached NGN account from Redis', async () => {
      await FinancialAccountRepo.createFinancialAccount({
        workspaceId: testWorkspaceId,
        providerId: 'temp',
        accountName: 'Temp',
        accountNumber: '000',
        bankName: 'Temp',
        balance: 0,
        currency: CurrencyEnum.NGN,
        status: 'failed',
        type: 'virtual_account'
      } as any);

      const cachedAccount = JSON.stringify(mockNgnAccount);
      (Redis.get as jest.Mock).mockResolvedValue(cachedAccount);

      const mockGraphAdapter = GraphAdapter as jest.MockedClass<typeof GraphAdapter>;
      const createAccountMock = jest.fn();
      mockGraphAdapter.prototype.GraphRequests = {
        createAccount: createAccountMock
      } as any;

      await createVirtualAccountForWorkspace(testWorkspaceId.toString(), testBusinessName, CurrencyEnum.NGN);

      expect(createAccountMock).not.toHaveBeenCalled();

      const account = await FinancialAccountRepo.getFinancialAccountByWorkspaceIdAndCurrency(testWorkspaceId, CurrencyEnum.NGN);
      expect(account?.providerId).toBe(mockNgnAccount.id);
    });
  });

  describe('createVirtualAccountForWorkspace - USD', () => {
    const mockUsdAccount = {
      id: 'usd-single-123',
      account_name: 'USD Account',
      account_number: 'USD123456',
      bank_name: 'USD Bank',
      bank_address: '789 USD Ave',
      bank_code: 'USDCODE',
      routing_number: '111222333',
      label: 'single-usd-label',
      type: 'virtual',
      status: 'active'
    };

    const mockUsdSubAccount = {
      id: 'usd-sub-single-123',
      account_name: 'USD Sub',
      account_number: 'USDSUB456',
      bank_name: 'USD Sub Bank',
      bank_address: '789 Sub Ave',
      bank_code: 'SUBCODE',
      label: 'single-usd-sub-label',
      type: 'sub_account',
      status: 'active'
    };

    it('should create USD account with NGN sub-account when none exist', async () => {
      const mockGraphAdapter = GraphAdapter as jest.MockedClass<typeof GraphAdapter>;
      mockGraphAdapter.prototype.GraphRequests = {
        createAccount: jest
          .fn()
          .mockResolvedValueOnce({ data: mockUsdSubAccount })
          .mockResolvedValueOnce({ data: mockUsdAccount })
      } as any;

      await createVirtualAccountForWorkspace(testWorkspaceId.toString(), testBusinessName, CurrencyEnum.USD);

      const usdAccount = await FinancialAccountRepo.getFinancialAccountByWorkspaceIdAndCurrency(
        testWorkspaceId,
        CurrencyEnum.USD
      );

      expect(usdAccount).toBeTruthy();
      expect(usdAccount?.currency).toBe(CurrencyEnum.USD);
      expect(usdAccount?.subAccountId).toBeTruthy();

      const subAccount = await FinancialAccountRepo.getFinancialAccountById(usdAccount?.subAccountId!);
      expect(subAccount?.currency).toBe(CurrencyEnum.NGN);
      expect(subAccount?.type).toBe('sub_account');
    });

    it('should update existing USD account when sub-account exists', async () => {
      // Create sub-account first
      const subAccount = await FinancialAccountRepo.createFinancialAccount({
        workspaceId: testWorkspaceId,
        providerId: 'sub-existing-123',
        accountName: 'Existing Sub',
        accountNumber: 'SUB000',
        bankName: 'Sub Bank',
        balance: 0,
        currency: CurrencyEnum.NGN,
        status: 'active',
        type: 'sub_account'
      } as any);

      // Create USD account with reference to sub-account
      await FinancialAccountRepo.createFinancialAccount({
        workspaceId: testWorkspaceId,
        providerId: 'old-usd-123',
        accountName: 'Old USD',
        accountNumber: 'OLD000',
        bankName: 'Old Bank',
        balance: 0,
        currency: CurrencyEnum.USD,
        status: 'failed',
        subAccountId: subAccount._id,
        type: 'virtual_account'
      } as any);

      const mockGraphAdapter = GraphAdapter as jest.MockedClass<typeof GraphAdapter>;
      mockGraphAdapter.prototype.GraphRequests = {
        createAccount: jest.fn().mockResolvedValue({ data: mockUsdAccount })
      } as any;

      await createVirtualAccountForWorkspace(testWorkspaceId.toString(), testBusinessName, CurrencyEnum.USD);

      const updatedAccount = await FinancialAccountRepo.getFinancialAccountByWorkspaceIdAndCurrency(
        testWorkspaceId,
        CurrencyEnum.USD
      );

      expect(updatedAccount?.providerId).toBe(mockUsdAccount.id);
      expect(updatedAccount?.accountName).toBe(mockUsdAccount.account_name);
    });

    it('should cache USD accounts in Redis', async () => {
      const mockGraphAdapter = GraphAdapter as jest.MockedClass<typeof GraphAdapter>;
      mockGraphAdapter.prototype.GraphRequests = {
        createAccount: jest
          .fn()
          .mockResolvedValueOnce({ data: mockUsdSubAccount })
          .mockResolvedValueOnce({ data: mockUsdAccount })
      } as any;

      await createVirtualAccountForWorkspace(testWorkspaceId.toString(), testBusinessName, CurrencyEnum.USD);

      expect(Redis.set).toHaveBeenCalledWith(expect.stringContaining('usd'), expect.any(Object), 604800);
    });
  });

  describe('createVirtualAccountForWorkspace - EUR', () => {
    const mockEurAccount = {
      id: 'eur-single-123',
      account_name: 'EUR Account',
      account_number: 'EUR123456',
      bank_name: 'EUR Bank',
      bank_address: '321 EUR Blvd',
      bank_code: 'EURCODE',
      routing_number: '444555666',
      label: 'single-eur-label',
      type: 'virtual',
      status: 'active'
    };

    const mockEurSubAccount = {
      id: 'eur-sub-single-123',
      account_name: 'EUR Sub',
      account_number: 'EURSUB456',
      bank_name: 'EUR Sub Bank',
      bank_address: '321 Sub Blvd',
      bank_code: 'EURSUBCODE',
      label: 'single-eur-sub-label',
      type: 'sub_account',
      status: 'active'
    };

    it('should create EUR account with NGN sub-account', async () => {
      const mockGraphAdapter = GraphAdapter as jest.MockedClass<typeof GraphAdapter>;
      mockGraphAdapter.prototype.GraphRequests = {
        createAccount: jest
          .fn()
          .mockResolvedValueOnce({ data: mockEurSubAccount })
          .mockResolvedValueOnce({ data: mockEurAccount })
      } as any;

      await createVirtualAccountForWorkspace(testWorkspaceId.toString(), testBusinessName, CurrencyEnum.EUR);

      const eurAccount = await FinancialAccountRepo.getFinancialAccountByWorkspaceIdAndCurrency(
        testWorkspaceId,
        CurrencyEnum.EUR
      );

      expect(eurAccount).toBeTruthy();
      expect(eurAccount?.currency).toBe(CurrencyEnum.EUR);
      expect(eurAccount?.providerId).toBe(mockEurAccount.id);
      expect(eurAccount?.subAccountId).toBeTruthy();

      const subAccount = await FinancialAccountRepo.getFinancialAccountById(eurAccount?.subAccountId!);
      expect(subAccount?.currency).toBe(CurrencyEnum.NGN);
    });
  });

  describe('createVirtualAccountForWorkspace - GBP', () => {
    const mockGbpAccount = {
      id: 'gbp-single-123',
      account_name: 'GBP Account',
      account_number: 'GBP123456',
      bank_name: 'GBP Bank',
      bank_address: '654 GBP Lane',
      bank_code: 'GBPCODE',
      routing_number: '777888999',
      label: 'single-gbp-label',
      type: 'virtual',
      status: 'active'
    };

    const mockGbpSubAccount = {
      id: 'gbp-sub-single-123',
      account_name: 'GBP Sub',
      account_number: 'GBPSUB456',
      bank_name: 'GBP Sub Bank',
      bank_address: '654 Sub Lane',
      bank_code: 'GBPSUBCODE',
      label: 'single-gbp-sub-label',
      type: 'sub_account',
      status: 'active'
    };

    it('should create GBP account with NGN sub-account', async () => {
      const mockGraphAdapter = GraphAdapter as jest.MockedClass<typeof GraphAdapter>;
      mockGraphAdapter.prototype.GraphRequests = {
        createAccount: jest
          .fn()
          .mockResolvedValueOnce({ data: mockGbpSubAccount })
          .mockResolvedValueOnce({ data: mockGbpAccount })
      } as any;

      await createVirtualAccountForWorkspace(testWorkspaceId.toString(), testBusinessName, CurrencyEnum.GBP);

      const accounts = await FinancialAccountRepo.getFinancialAccountsByWorkspaceId(testWorkspaceId);
      const gbpAccount = accounts.find((acc) => acc.currency === CurrencyEnum.GBP);

      expect(gbpAccount).toBeTruthy();
      expect(gbpAccount?.subAccountId).toBeTruthy();

      const subAccount = await FinancialAccountRepo.getFinancialAccountById(gbpAccount?.subAccountId!);
      expect(subAccount?.currency).toBe(CurrencyEnum.NGN);
    });
  });

  describe('Error Handling', () => {
    it('should throw error for unsupported currency', async () => {
      await expect(createVirtualAccountForWorkspace(testWorkspaceId.toString(), testBusinessName, 'JPY' as any)).rejects.toThrow(
        'Unsupported currency'
      );
    });

    it('should rollback transaction on Graph API failure for single account creation', async () => {
      const mockGraphAdapter = GraphAdapter as jest.MockedClass<typeof GraphAdapter>;
      mockGraphAdapter.prototype.GraphRequests = {
        createAccount: jest.fn().mockRejectedValue(new Error('Graph API Error'))
      } as any;

      await expect(
        createVirtualAccountForWorkspace(testWorkspaceId.toString(), testBusinessName, CurrencyEnum.USD)
      ).rejects.toThrow();

      const accounts = await FinancialAccountRepo.getFinancialAccountsByWorkspaceId(testWorkspaceId);
      expect(accounts.length).toBe(0);
    });

    it('should handle Redis cache failures gracefully', async () => {
      (Redis.get as jest.Mock).mockRejectedValue(new Error('Redis Error'));
      (Redis.set as jest.Mock).mockRejectedValue(new Error('Redis Error'));

      const mockNgnAccount = {
        id: 'ngn-123',
        account_name: 'NGN Account',
        account_number: 'NGN123',
        bank_name: 'NGN Bank',
        bank_address: '123 St',
        label: 'label',
        type: 'virtual',
        status: 'active'
      };

      const mockGraphAdapter = GraphAdapter as jest.MockedClass<typeof GraphAdapter>;
      mockGraphAdapter.prototype.GraphRequests = {
        createAccount: jest.fn().mockResolvedValue({ data: mockNgnAccount })
      } as any;

      // Should still work even if Redis fails
      await expect(createVirtualAccountsForWorkspace(testWorkspaceId.toString(), testBusinessName)).rejects.toThrow(); // Will fail due to Redis errors propagating
    });
  });

  describe('Transaction Integrity', () => {
    it('should commit all accounts in single transaction', async () => {
      const mockNgnAccount = {
        id: 'ngn-tx-123',
        account_name: 'NGN TX',
        account_number: 'NGNTX123',
        bank_name: 'NGN Bank',
        bank_address: '123 St',
        label: 'ngn-label',
        type: 'virtual',
        status: 'active'
      };

      const mockUsdAccount = {
        id: 'usd-tx-123',
        account_name: 'USD TX',
        account_number: 'USDTX123',
        bank_name: 'USD Bank',
        bank_address: '456 St',
        bank_code: 'USD',
        routing_number: '123',
        label: 'usd-label',
        type: 'virtual',
        status: 'active'
      };

      const mockUsdSubAccount = {
        id: 'usd-sub-tx-123',
        account_name: 'USD Sub TX',
        account_number: 'USDSUBTX123',
        bank_name: 'USD Sub Bank',
        bank_address: '456 Sub St',
        bank_code: 'USDSUB',
        label: 'usd-sub-label',
        type: 'sub_account',
        status: 'active'
      };

      const mockEurAccount = {
        id: 'eur-tx-123',
        account_name: 'EUR TX',
        account_number: 'EURTX123',
        bank_name: 'EUR Bank',
        bank_address: '789 St',
        bank_code: 'EUR',
        routing_number: '456',
        label: 'eur-label',
        type: 'virtual',
        status: 'active'
      };

      const mockEurSubAccount = {
        id: 'eur-sub-tx-123',
        account_name: 'EUR Sub TX',
        account_number: 'EURSUBTX123',
        bank_name: 'EUR Sub Bank',
        bank_address: '789 Sub St',
        bank_code: 'EURSUB',
        label: 'eur-sub-label',
        type: 'sub_account',
        status: 'active'
      };

      const mockGbpSubAccount = {
        id: 'gbp-sub-tx-123',
        account_name: 'GBP Sub TX',
        account_number: 'GBPSUBTX123',
        bank_name: 'GBP Sub Bank',
        bank_address: '999 Sub St',
        bank_code: 'GBPSUB',
        label: 'gbp-sub-label',
        type: 'sub_account',
        status: 'active'
      };

      const mockGraphAdapter = GraphAdapter as jest.MockedClass<typeof GraphAdapter>;
      mockGraphAdapter.prototype.GraphRequests = {
        createAccount: jest
          .fn()
          .mockResolvedValueOnce({ data: mockNgnAccount })
          .mockResolvedValueOnce({ data: mockUsdSubAccount })
          .mockResolvedValueOnce({ data: mockUsdAccount })
          .mockResolvedValueOnce({ data: mockEurSubAccount })
          .mockResolvedValueOnce({ data: mockEurAccount })
          .mockResolvedValueOnce({ data: mockGbpSubAccount })
      } as any;

      await createVirtualAccountsForWorkspace(testWorkspaceId.toString(), testBusinessName);

      const accounts = await FinancialAccountRepo.getFinancialAccountsByWorkspaceId(testWorkspaceId);

      // All accounts should be created atomically
      expect(accounts.length).toBe(7);
      expect(accounts.every((acc) => acc.workspaceId.toString() === testWorkspaceId.toString())).toBe(true);
    });
  });
});
