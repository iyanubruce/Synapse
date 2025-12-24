import mongoose, { Schema, Document, Types } from 'mongoose';
import {
  IntegrationProvider,
  IntegrationTransactionType,
  IntegrationTransactionCategory,
  IntegrationTransactionMethod,
  IntegrationTransactionStatus
} from '../../../constants/integrations';

export interface IntegrationTransactionAttributes extends Document {
  _id: Types.ObjectId;
  workspaceId: Types.ObjectId;
  integrationUserId?: Types.ObjectId; // Reference to IntegrationUser model
  integrationAccountId?: Types.ObjectId; // Reference to IntegrationAccount model
  integrationCardId?: Types.ObjectId; // Reference to IntegrationCard model
  provider: IntegrationProvider;
  providerTransactionId: string; // Transaction ID from the provider

  // Transaction type and category
  transactionType: IntegrationTransactionType;
  transactionCategory: IntegrationTransactionCategory;
  transactionMethod?: IntegrationTransactionMethod;

  // Transaction status
  status: IntegrationTransactionStatus;

  // Amount details
  amount: number;
  currency: string;
  fee?: number;
  netAmount?: number; // Amount after fees

  // Exchange/conversion details (for swaps or cross-currency transactions)
  sourceAmount?: number;
  sourceCurrency?: string;
  destinationAmount?: number;
  destinationCurrency?: string;
  exchangeRate?: number;

  // Transaction parties
  sender?: {
    name?: string;
    accountNumber?: string;
    accountName?: string;
    bankCode?: string;
    bankName?: string;
    email?: string;
    phone?: string;
  };

  recipient?: {
    name?: string;
    accountNumber?: string;
    accountName?: string;
    bankCode?: string;
    bankName?: string;
    email?: string;
    phone?: string;
  };

  // Transaction description and reference
  description?: string;
  reference?: string;
  externalReference?: string;
  narration?: string;

  // Card transaction specific fields
  cardDetails?: {
    cardId?: string;
    last4Digits?: string;
    merchant?: string;
    merchantCategory?: string;
    merchantCity?: string;
    merchantCountry?: string;
    authorizationCode?: string;
  };

  // Payout/Beneficiary specific fields
  beneficiaryId?: string;
  payoutDestinationId?: string;

  // Virtual account specific fields
  virtualAccountId?: string;

  // Wallet specific fields
  walletDetails?: {
    chain?: string;
    walletAddress?: string;
    transactionHash?: string;
    blockNumber?: string;
  };

  // Location and metadata
  country?: string;
  ipAddress?: string;
  userAgent?: string;

  // Provider-specific data
  providerData?: {
    createdAt?: string;
    updatedAt?: string;
    completedAt?: string;
    failedAt?: string;
    accountId?: string;
    personId?: string;
    businessId?: string;
    customerId?: string;
    [key: string]: any;
  };

  // Raw provider response
  raw?: any; // Stores the complete raw response from provider
  environment: 'sandbox' | 'production';

  // Transaction status tracking
  isReconciled?: boolean; // For accounting/reconciliation purposes
  reconciledAt?: Date;

  // Timestamps
  initiatedAt?: Date;
  completedAt?: Date;
  failedAt?: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

const integrationTransactionSchema = new Schema<IntegrationTransactionAttributes>(
  {
    workspaceId: {
      type: Schema.Types.ObjectId,
      ref: 'Workspace',
      required: true,
      index: true
    },
    integrationUserId: {
      type: Schema.Types.ObjectId,
      ref: 'IntegrationUser',
      index: true
    },
    integrationAccountId: {
      type: Schema.Types.ObjectId,
      ref: 'IntegrationAccount',
      index: true
    },
    integrationCardId: {
      type: Schema.Types.ObjectId,
      ref: 'IntegrationCard',
      index: true
    },
    provider: {
      type: String,
      required: true,
      index: true
    },
    providerTransactionId: {
      type: String,
      required: true,
      index: true
    },
    transactionType: {
      type: String,
      required: true,
      index: true
    },
    transactionCategory: {
      type: String,
      required: true,
      index: true
    },
    transactionMethod: {
      type: String
    },
    status: {
      type: String,
      required: true,
      default: IntegrationTransactionStatus.Pending,
      index: true
    },
    amount: {
      type: Number,
      required: true,
      index: true
    },
    currency: {
      type: String,
      required: true,
      index: true
    },
    fee: Number,
    netAmount: Number,
    sourceAmount: Number,
    sourceCurrency: String,
    destinationAmount: Number,
    destinationCurrency: String,
    exchangeRate: Number,
    sender: {
      name: String,
      accountNumber: String,
      accountName: String,
      bankCode: String,
      bankName: String,
      email: String,
      phone: String
    },
    recipient: {
      name: String,
      accountNumber: String,
      accountName: String,
      bankCode: String,
      bankName: String,
      email: String,
      phone: String
    },
    description: String,
    reference: {
      type: String,
      index: true
    },
    externalReference: String,
    narration: String,
    cardDetails: {
      cardId: String,
      last4Digits: String,
      merchant: String,
      merchantCategory: String,
      merchantCity: String,
      merchantCountry: String,
      authorizationCode: String
    },
    beneficiaryId: String,
    payoutDestinationId: String,
    virtualAccountId: String,
    walletDetails: {
      chain: String,
      walletAddress: String,
      transactionHash: String,
      blockNumber: String
    },
    country: String,
    ipAddress: String,
    userAgent: String,
    providerData: {
      type: Schema.Types.Mixed,
      default: {}
    },
    raw: {
      type: Schema.Types.Mixed,
      default: {}
    },
    environment: {
      type: String,
      enum: ['sandbox', 'production'],
      required: true,
      default: 'production',
      index: true
    },
    isReconciled: {
      type: Boolean,
      default: false,
      index: true
    },
    reconciledAt: Date,
    initiatedAt: Date,
    completedAt: Date,
    failedAt: Date
  },
  {
    timestamps: true
  }
);

// Compound indexes for efficient queries
integrationTransactionSchema.index({ workspaceId: 1, provider: 1, providerTransactionId: 1 }, { unique: true });
integrationTransactionSchema.index({ workspaceId: 1, status: 1, createdAt: -1 });
integrationTransactionSchema.index({ userId: 1, provider: 1, createdAt: -1 });
integrationTransactionSchema.index({ integrationUserId: 1, status: 1, createdAt: -1 });
integrationTransactionSchema.index({ integrationAccountId: 1, createdAt: -1 });
integrationTransactionSchema.index({ integrationCardId: 1, createdAt: -1 });
integrationTransactionSchema.index({ reference: 1, provider: 1 });
integrationTransactionSchema.index({ transactionCategory: 1, status: 1, createdAt: -1 });
integrationTransactionSchema.index({ currency: 1, createdAt: -1 });
integrationTransactionSchema.index({ completedAt: -1 });

// Instance methods
integrationTransactionSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.__v;
  return obj;
};

const IntegrationTransaction = mongoose.model<IntegrationTransactionAttributes>(
  'IntegrationTransaction',
  integrationTransactionSchema
);
export default IntegrationTransaction;
