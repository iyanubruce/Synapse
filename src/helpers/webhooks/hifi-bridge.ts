import logger from '../../utils/logger';
import * as HifiBridgeInterfaces from '../../interfaces/hifi-bridge';
import * as IntegrationUserRepo from '../../database/repositories/integrations/user';
import { BadRequestError } from '../../errors';
import * as FinancialAccountRepo from '../../database/repositories/financial-account';
import { IntegrationUserType } from '../../constants/integrations';
import config from '../../config/env';
export interface HifiBridgeWebhookEvent {
  eventId: string;
  eventCategory: string;
  eventType: string;
  eventAction: string;
  data: any;
  createdAt: string;
  timestamp: string;
  version: string;
}

interface WebhookHandler {
  (data: any): Promise<any>;
}

const eventHandlers: Record<string, WebhookHandler> = {
  'USER.STATUS.CREATE': handleUserStatusCreate,
  'KYC.DATA.UPDATE': handleKycDataUpdate,
  'KYC.STATUS.CREATE': handleKycDataCreate,
  // 'KYC_LINK.CREATE': handleKycLinkCreate,
  'KYC_LINK.UPDATE': handleKycLinkUpdate,
  'WALLET.TRANSFER.CREATE': handleWalletTransferCreate,
  'WALLET.BRIDGE.CREATE': handleWalletBridgeCreate,
  'WALLET.TOKEN.BALANCE.UPDATE': handleWalletTokenBalanceUpdate,
  'ACCOUNT.ONRAMP.CREATE': handleAccountOnrampCreate,
  'ACCOUNT.OFFRAMP.CREATE': handleAccountOfframpCreate,
  'ACCOUNT.VIRTUAL_ACCOUNT.CREATE': handleAccountVirtualAccountCreate,
  'ONRAMP.CREATE': handleOnrampCreate,
  'OFFRAMP.CREATE': handleOfframpCreate
};

export async function handleHifiBridgeWebhookEvent(eventData: HifiBridgeWebhookEvent): Promise<any> {
  const { eventId, eventType, eventCategory, data, createdAt, timestamp, version } = eventData;
  const handler = eventHandlers[eventType];
  data.createdAt = createdAt;
  data.timestamp = timestamp;
  data.version = version;
  data.eventId = eventId;
  data.eventType = eventType;
  data.eventCategory = eventCategory;
  data.eventAction = eventData.eventAction;

  if (handler) {
    return await handler(data);
  } else {
    logger.info(`No handler found for Hifi Bridge event type: ${eventCategory}`);
  }
}

interface UserWalletAddress {
  address: string;
}

interface UserWallets {
  INDIVIDUAL: {
    POLYGON_AMOY?: UserWalletAddress;
    ETHEREUM_TESTNET?: UserWalletAddress;
    [key: string]: UserWalletAddress | undefined;
  };
}

export interface UserStatusCreateData {
  eventId: string;
  eventType: string;
  eventCategory: string;
  id: string;
  name: string;
  type: string;
  email: string;
  wallets: UserWallets;
  createdAt?: string;
  timestamp?: string;
  version?: string;
}

async function handleUserStatusCreate(data: UserStatusCreateData) {
  logger.info(`Handling USER.STATUS.CREATE event for user ID: ${data.id}`);
  const user = await IntegrationUserRepo.getIntegrationUserByProviderId(data.id);

  if (!user) {
    throw new BadRequestError(`User with provider ID ${data.id} not found.`);
  }

  return {
    workspace: user.workspaceId,
    eventId: data.eventId,
    eventType: data.eventType,
    eventCategory: data.eventCategory,
    data: {
      id: data.id,
      name: data.name,
      type: data.type,
      email: data.email,
      wallets: data.wallets
    },
    createdAt: data.createdAt,
    timestamp: data.timestamp,
    version: data.version
  };
}

interface Address {
  city: string;
  country: string;
  postalCode: string;
  addressLine1: string;
  stateProvinceRegion: string;
}

interface KycInfo {
  type: string;
  email: string;
  phone: string | null;
  idType: string | null;
  address: Address;
  purpose: string | null;
  idNumber: string | null;
  lastName: string;
  firstName: string;
  govIdType: string | null;
  ipAddress: string | null;
  middleName: string | null;
  dateOfBirth: string;
  govIdNumber: string | null;
  nationality: string | null;
  govIdBackUrl: string | null;
  govIdCountry: string | null;
  govIdFrontUrl: string | null;
  lastNameLocal: string | null;
  countryOfBirth: string | null;
  firstNameLocal: string | null;
  middleNameLocal: string | null;
  additionalIdType: string | null;
  govIdHandHoldUrl: string | null;
  supplementaryUrl: string | null;
  govIdIssuanceDate: string | null;
  proofOfAddressUrl: string | null;
  supplementaryInfo: string | null;
  additionalIdNumber: string | null;
  proofOfAddressType: string | null;
  sofEuQuestionnaire: string | null;
  govIdExpirationDate: string | null;
  govIdIssuanceAuthority: string | null;
  productServiceCategory: string | null;
  taxIdentificationNumber: string | null;
}

interface KycDataUpdateData {
  eventId: string;
  eventType: string;
  eventCategory: string;
  eventAction: string;
  userId: string;
  kycInfo: KycInfo;
  createdAt?: string;
  timestamp?: string;
  version?: string;
}

async function handleKycDataUpdate(data: KycDataUpdateData) {
  logger.info(`Handling KYC.DATA.UPDATE event for user ID: ${data.userId}`);
  const user = await IntegrationUserRepo.getIntegrationUserByProviderId(data.userId);

  if (!user) {
    throw new BadRequestError(`User with provider ID ${data.userId} not found.`);
  }
  const { eventId, eventType, eventCategory, createdAt, timestamp, version, eventAction, ...rest } = data;
  return {
    workspace: user.workspaceId,
    eventId: data.eventId,
    eventType: data.eventType,
    eventCategory: data.eventCategory,
    data: rest,
    createdAt: data.createdAt,
    timestamp: data.timestamp,
    version: data.version
  };
}

interface RailStatus {
  status: string;
  message: string;
  warnings: string[];
}

interface PaymentRailStatus {
  [railName: string]: RailStatus;
}

interface CurrencyRails {
  [currency: string]: PaymentRailStatus;
}

interface RegionKycStatus {
  limit: Record<string, any>;
  onRamp: CurrencyRails;
  status: string;
  message: string;
  offRamp: CurrencyRails;
  warnings: string[];
}

interface KycStatusCreateData {
  eventId: string;
  eventType: string;
  eventCategory: string;
  eventAction: string;
  userId: string;
  createdAt?: string;
  timestamp?: string;
  version?: string;
  [region: string]: string | RegionKycStatus | undefined;
}

async function handleKycDataCreate(data: KycStatusCreateData) {
  logger.info(`Handling KYC.STATUS.CREATE event for user ID: ${data.userId}`);
  const user = await IntegrationUserRepo.getIntegrationUserByProviderId(data.userId);

  if (!user) {
    throw new BadRequestError(`User with provider ID ${data.userId} not found.`);
  }
  const account = await FinancialAccountRepo.getFinancialAccountByWorkspaceId(user.workspaceId);
  if (!account) {
    throw new BadRequestError(`Financial account for workspace ID ${user.workspaceId} not found.`);
  }
  const charge =
    user.userType === IntegrationUserType.Individual
      ? config.integrations.hifiBridge.charges.kycVerificationCharge / 100
      : config.integrations.hifiBridge.charges.kybBusinessVerificationCharge / 100;

  await FinancialAccountRepo.deductFromFinancialAccount(account.id, charge);

  const { eventId, eventType, eventCategory, createdAt, timestamp, version, eventAction, ...rest } = data;
  return {
    workspace: user.workspaceId,
    eventId: data.eventId,
    eventType: data.eventType,
    eventCategory: data.eventCategory,
    data: rest,
    createdAt: data.createdAt,
    timestamp: data.timestamp,
    version: data.version
  };
}

interface KycLinkCreateData {
  eventId: string;
  eventType: string;
  eventCategory: string;
  id: string;
  rails: string[];
  valid: boolean;
  userId: string | null;
  userType: string;
  createdAt: string;
  expiredAt: string;
  templateId: string;
  redirectUrl: string | null;
  sessionToken: string;
  timestamp?: string;
  version?: string;
  eventAction?: string;
}

async function handleKycLinkUpdate(data: KycLinkCreateData) {
  logger.info(`Handling KYC_LINK.UPDATE event for user ID: ${data.userId}`);
  if (!data.userId) {
    throw new BadRequestError('Missing provider user id on KYC link update event');
  }
  const user = await IntegrationUserRepo.getIntegrationUserByProviderId(data.userId);

  if (!user) {
    throw new BadRequestError(`User with provider ID ${data.userId} not found.`);
  }
  const { eventId, eventType, eventCategory, createdAt, timestamp, version, eventAction, ...rest } = data;
  return {
    workspace: user.workspaceId,
    eventId: data.eventId,
    eventType: data.eventType,
    eventCategory: data.eventCategory,
    data: rest,
    createdAt: data.createdAt,
    timestamp: data.timestamp,
    version: data.version
  };
}

interface WalletUser {
  email: string;
  lastName: string;
  firstName: string;
  businessName: string | null;
}

interface TransferSource {
  user: WalletUser;
  userId: string;
  walletType: string;
  walletAddress: string;
}

interface TransferDestination {
  user: WalletUser;
  userId: string;
  walletAddress: string;
}

interface TransferReceipt {
  transactionHash: string | null;
  userOpHash: string | null;
}

interface WalletTransferCreateData {
  eventId: string;
  eventType: string;
  eventCategory: string;
  eventAction?: string;
  createdAt?: string;
  timestamp?: string;
  version?: string;
  id: string;
  chain: string;
  amount: number;
  source: TransferSource;
  status: string;
  receipt: TransferReceipt;
  currency: string;
  requestId: string;
  updatedAt: string;
  destination: TransferDestination;
  developerFee: number | null;
  failedReason: string | null;
  contractAddress: string;
  amountIncludeDeveloperFee: number | null;
  transferDetails?: any;
  transfer?: any;
}

async function handleWalletTransferCreate(data: WalletTransferCreateData) {
  logger.info(`Handling WALLET.TRANSFER.CREATE event`);
  const transfer = data.transferDetails || data.transfer || null;
  const providerUserId = transfer?.source?.userId || transfer?.destination?.userId || data.source?.userId;

  if (!providerUserId) {
    throw new BadRequestError('Missing provider user id on transfer event');
  }

  const user = await IntegrationUserRepo.getIntegrationUserByProviderId(providerUserId);

  if (!user) {
    throw new BadRequestError(`User with provider ID ${providerUserId} not found.`);
  }

  const { eventId, eventType, eventCategory, createdAt, timestamp, version, eventAction, ...rest } = data;
  return {
    workspace: user.workspaceId,
    eventId: data.eventId,
    eventType: data.eventType,
    eventCategory: data.eventCategory,
    data: rest,
    createdAt: data.createdAt,
    timestamp: data.timestamp,
    version: data.version
  };
}

interface BridgeEndpoint {
  chain: string;
  userId: string;
  currency: string;
  walletAddress: string;
}

interface QuoteAmount {
  amount: string;
  currency: string;
}

interface QuoteInformation {
  rate: string;
  railFee: QuoteAmount;
  sendNet: QuoteAmount;
  expiresAt: string;
  sendGross: QuoteAmount;
  receiveNet: QuoteAmount;
  receiveGross: QuoteAmount;
}

interface WalletBridgeTransferDetails {
  id: string;
  fee: number | null;
  amount: number;
  source: BridgeEndpoint;
  status: string;
  createdAt: string;
  requestId: string;
  updatedAt: string;
  destination: BridgeEndpoint;
  failedReason: string | null;
  quoteInformation?: QuoteInformation;
}

interface WalletBridgeCreateData {
  eventId: string;
  eventType: string;
  eventCategory: string;
  eventAction?: string;
  createdAt?: string;
  timestamp?: string;
  version?: string;
  transferType: 'WALLET.BRIDGE';
  transferDetails: WalletBridgeTransferDetails;
}

async function handleWalletBridgeCreate(data: WalletBridgeCreateData) {
  logger.info(`Handling WALLET.BRIDGE.CREATE event`);
  const transfer = data.transferDetails || (data as any).transfer || null;
  const providerUserId = transfer?.source?.userId || transfer?.destination?.userId;

  if (!providerUserId) {
    throw new BadRequestError('Missing provider user id on bridge transfer event');
  }

  const user = await IntegrationUserRepo.getIntegrationUserByProviderId(providerUserId);

  if (!user) {
    throw new BadRequestError(`User with provider ID ${providerUserId} not found.`);
  }

  const { eventId, eventType, eventCategory, createdAt, timestamp, version, eventAction, ...rest } = data as any;
  return {
    workspace: user.workspaceId,
    eventId: data.eventId,
    eventType: data.eventType,
    eventCategory: data.eventCategory,
    data: rest,
    createdAt: data.createdAt,
    timestamp: data.timestamp,
    version: data.version
  };
}

interface BalanceWalletInfo {
  id: string;
  chain: string;
  address: string;
  walletType: string;
}

interface WalletTransactionInfo {
  type: string;
  chain: string;
  amount: string;
  status: string;
  currency: string;
  rawAmount?: string;
  unitAmount?: string;
  sourceAddress?: string;
  contractAddress?: string;
  transactionHash?: string | null;
  destinationAddress?: string;
}

interface WalletTokenBalanceUpdateData {
  eventId: string;
  eventType: string;
  eventCategory: string;
  eventAction?: string;
  createdAt?: string;
  timestamp?: string;
  version?: string;
  id: string;
  userId: string;
  wallet: BalanceWalletInfo;
  transaction: WalletTransactionInfo;
}

async function handleWalletTokenBalanceUpdate(data: WalletTokenBalanceUpdateData) {
  logger.info(`Handling WALLET.TOKEN.BALANCE.UPDATE event for user ID: ${data.userId}`);
  const user = await IntegrationUserRepo.getIntegrationUserByProviderId(data.userId);

  if (!user) {
    throw new BadRequestError(`User with provider ID ${data.userId} not found.`);
  }

  const { eventId, eventType, eventCategory, createdAt, timestamp, version, eventAction, ...rest } = data as any;
  return {
    workspace: user.workspaceId,
    eventId: data.eventId,
    eventType: data.eventType,
    eventCategory: data.eventCategory,
    data: rest,
    createdAt: data.createdAt,
    timestamp: data.timestamp,
    version: data.version
  };
}

interface OnrampRail {
  currency: string;
  railType: string;
  paymentRail?: string;
}

interface AccountOnrampCreateData {
  eventId: string;
  eventType: string;
  eventCategory: string;
  eventAction?: string;
  createdAt?: string;
  timestamp?: string;
  version?: string;
  rail: OnrampRail;
  userId: string;
  bankName: string;
  accountId: string;
  accountType: string;
  accountNumber: string;
  routingNumber: string;
}

async function handleAccountOnrampCreate(data: AccountOnrampCreateData) {
  logger.info(`Handling ACCOUNT.ONRAMP.CREATE event for user ID: ${data.userId}`);
  const user = await IntegrationUserRepo.getIntegrationUserByProviderId(data.userId);

  if (!user) {
    throw new BadRequestError(`User with provider ID ${data.userId} not found.`);
  }

  const { eventId, eventType, eventCategory, createdAt, timestamp, version, eventAction, ...rest } = data as any;
  return {
    workspace: user.workspaceId,
    eventId: data.eventId,
    eventType: data.eventType,
    eventCategory: data.eventCategory,
    data: rest,
    createdAt: data.createdAt,
    timestamp: data.timestamp,
    version: data.version
  };
}

interface AccountOfframpCreateData {
  eventId: string;
  eventType: string;
  eventCategory: string;
  eventAction?: string;
  createdAt?: string;
  timestamp?: string;
  version?: string;
  iban?: string | null;
  rail: OnrampRail;
  userId: string;
  bankName: string;
  currency?: string;
  accountId: string;
  accountType: string;
  bankCountry?: string | null;
  accountNumber: string;
  routingNumber?: string;
  beneficiaryCity?: string | null;
  accountOwnerName?: string | null;
  accountOwnerType?: string | null;
  beneficiaryState?: string | null;
  beneficiaryCountry?: string | null;
  beneficiaryPostalCode?: string | null;
  beneficiaryStreetLine1?: string | null;
  beneficiaryStreetLine2?: string | null;
  businessIdentifierCode?: string | null;
}

async function handleAccountOfframpCreate(data: AccountOfframpCreateData) {
  logger.info(`Handling ACCOUNT.OFFRAMP.CREATE event for user ID: ${data.userId}`);
  const user = await IntegrationUserRepo.getIntegrationUserByProviderId(data.userId);

  if (!user) {
    throw new BadRequestError(`User with provider ID ${data.userId} not found.`);
  }

  const { eventId, eventType, eventCategory, createdAt, timestamp, version, eventAction, ...rest } = data as any;
  return {
    workspace: user.workspaceId,
    eventId: data.eventId,
    eventType: data.eventType,
    eventCategory: data.eventCategory,
    data: rest,
    createdAt: data.createdAt,
    timestamp: data.timestamp,
    version: data.version
  };
}

interface DepositInstructions {
  bankName: string;
  bankAddress?: string;
  beneficiary?: any;
  accountNumber?: string;
  routingNumber?: string;
}

interface AccountVirtualAccountCreateData {
  eventId: string;
  eventType: string;
  eventCategory: string;
  eventAction?: string;
  createdAt?: string;
  timestamp?: string;
  version?: string;
  userId: string;
  railStatus: string;
  paymentRails?: string[];
  microDeposits?: { data: any[]; count: number };
  sourceCurrency?: string;
  destinationChain?: string;
  virtualAccountId: string;
  depositInstructions?: DepositInstructions;
  destinationCurrency?: string;
  destinationWalletAddress?: string;
}

async function handleAccountVirtualAccountCreate(data: AccountVirtualAccountCreateData) {
  logger.info(`Handling ACCOUNT.VIRTUAL_ACCOUNT.CREATE event for user ID: ${data.userId}`);
  const user = await IntegrationUserRepo.getIntegrationUserByProviderId(data.userId);

  if (!user) {
    throw new BadRequestError(`User with provider ID ${data.userId} not found.`);
  }

  const { eventId, eventType, eventCategory, createdAt, timestamp, version, eventAction, ...rest } = data as any;
  return {
    workspace: user.workspaceId,
    eventId: data.eventId,
    eventType: data.eventType,
    eventCategory: data.eventCategory,
    data: rest,
    createdAt: data.createdAt,
    timestamp: data.timestamp,
    version: data.version
  };
}

interface OnrampSource {
  user: WalletUser;
  amount: number;
  userId: string;
  currency: string;
  accountId: string | null;
}

interface OnrampDestination {
  user: WalletUser;
  chain: string;
  amount: number | null;
  userId: string;
  currency: string;
  walletAddress: string | null;
}

interface OnrampReceipt {
  transactionHash: string | null;
}

interface OnrampTransferDetails {
  id: string;
  source: OnrampSource;
  status: string;
  receipt: OnrampReceipt;
  createdAt: string;
  requestId: string;
  updatedAt: string;
  destination: OnrampDestination;
  developerFee: number | null;
  failedReason: string | null;
  quoteInformation: any | null;
}

interface OnrampCreateData {
  eventId: string;
  eventType: string;
  eventCategory: string;
  eventAction?: string;
  createdAt?: string;
  timestamp?: string;
  version?: string;
  transferType: 'ONRAMP';
  transferDetails: OnrampTransferDetails;
}

async function handleOnrampCreate(data: OnrampCreateData) {
  logger.info(`Handling ONRAMP.CREATE event`);
  const transfer = data.transferDetails || (data as any).transfer || null;
  const providerUserId = transfer?.source?.userId || transfer?.destination?.userId;

  if (!providerUserId) {
    throw new BadRequestError('Missing provider user id on onramp event');
  }

  const user = await IntegrationUserRepo.getIntegrationUserByProviderId(providerUserId);

  if (!user) {
    throw new BadRequestError(`User with provider ID ${providerUserId} not found.`);
  }

  const { eventId, eventType, eventCategory, createdAt, timestamp, version, eventAction, ...rest } = data as any;
  return {
    workspace: user.workspaceId,
    eventId: data.eventId,
    eventType: data.eventType,
    eventCategory: data.eventCategory,
    data: rest,
    createdAt: data.createdAt,
    timestamp: data.timestamp,
    version: data.version
  };
}

interface OfframpSource {
  user: WalletUser;
  chain: string;
  amount: number;
  userId: string;
  currency: string;
  walletAddress: string;
}

interface OfframpDestination {
  user: WalletUser;
  amount: number;
  userId: string;
  currency: string;
  accountId: string;
}

interface OfframpReceipt {
  transactionHash: string | null;
}

interface OfframpTransferDetails {
  id: string;
  source: OfframpSource;
  status: string;
  receipt: OfframpReceipt;
  createdAt: string;
  requestId: string;
  updatedAt: string;
  destination: OfframpDestination;
  developerFee: number | null;
  failedReason: string | null;
  transactionHash: string | null;
  quoteInformation: any | null;
}

interface OfframpCreateData {
  eventId: string;
  eventType: string;
  eventCategory: string;
  eventAction?: string;
  createdAt?: string;
  timestamp?: string;
  version?: string;
  transferType: 'OFFRAMP';
  transferDetails: OfframpTransferDetails;
}

async function handleOfframpCreate(data: OfframpCreateData) {
  logger.info(`Handling OFFRAMP.CREATE event`);
  const transfer = data.transferDetails || (data as any).transfer || null;
  const providerUserId = transfer?.source?.userId || transfer?.destination?.userId;

  if (!providerUserId) {
    throw new BadRequestError('Missing provider user id on offramp event');
  }

  const user = await IntegrationUserRepo.getIntegrationUserByProviderId(providerUserId);

  if (!user) {
    throw new BadRequestError(`User with provider ID ${providerUserId} not found.`);
  }

  const { eventId, eventType, eventCategory, createdAt, timestamp, version, eventAction, ...rest } = data as any;
  return {
    workspace: user.workspaceId,
    eventId: data.eventId,
    eventType: data.eventType,
    eventCategory: data.eventCategory,
    data: rest,
    createdAt: data.createdAt,
    timestamp: data.timestamp,
    version: data.version
  };
}
