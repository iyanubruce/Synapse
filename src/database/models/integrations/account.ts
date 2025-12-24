import mongoose, { Schema, Document, Types } from 'mongoose';
import {
  IntegrationProvider,
  IntegrationAccountType,
  IntegrationAccountStatus,
  IntegrationAccountStatusDetailed,
  IntegrationHolderType
} from '../../../constants/integrations';

export interface IntegrationAccountAttributes extends Document {
  _id: Types.ObjectId;
  workspaceId: Types.ObjectId;
  integrationUserId: Types.ObjectId; // Reference to IntegrationUser model
  provider: IntegrationProvider;
  providerAccountId: string; // Account ID from the provider
  accountType: IntegrationAccountType;

  // Account holder information
  holderName?: string;
  holderType?: IntegrationHolderType;

  // Bank account details
  bankName?: string;
  bankCode?: string;
  accountNumber?: string;
  routingNumber?: string;
  swiftCode?: string;
  iban?: string;

  // Account address/location
  country?: string;
  currency?: string;

  // Virtual account details
  virtualAccountNumber?: string;
  virtualAccountType?: string;

  // Wallet details
  chain?: string;
  walletAddress?: string;

  // Payout destination details
  payoutType?: string;
  network?: string;

  // Account status and verification
  status?: IntegrationAccountStatusDetailed;
  isVerified?: boolean;
  verificationStatus?: string;

  // Whitelist information (for Graph)
  whitelisted?: boolean;
  whitelistedAccounts?: Array<{
    itemId?: string;
    accountNumber?: string;
    accountName?: string;
    bankId?: string;
    bankCode?: string;
    status?: string;
    createdAt: Date;
    updatedAt: Date;
  }>;

  // Balance information
  balance?: {
    available?: number;
    current?: number;
    currency?: string;
  };

  // Account limits
  limits?: {
    daily?: number;
    monthly?: number;
    perTransaction?: number;
    currency?: string;
  };

  // Metadata from provider
  providerData?: {
    createdAt?: string;
    updatedAt?: string;
    personId?: string;
    businessId?: string;
    customerId?: string;
    reference?: string;
    [key: string]: any;
  };

  // Raw provider response
  raw?: any; // Stores the complete raw response from provider

  // Account status
  isActive: boolean;
  isDeleted: boolean;
  isPrimary?: boolean; // Mark if this is the primary account
  environment: 'sandbox' | 'production';
  createdAt?: Date;
  updatedAt?: Date;
}

const integrationAccountSchema = new Schema<IntegrationAccountAttributes>(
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
      required: true,
      index: true
    },
    provider: {
      type: String,
      required: true,
      enum: Object.values(IntegrationProvider),
      index: true
    },
    providerAccountId: {
      type: String,
      required: true,
      index: true
    },
    accountType: {
      type: String,
      required: true,
      enum: Object.values(IntegrationAccountType),
      index: true
    },
    holderName: String,
    holderType: {
      type: String,
      enum: Object.values(IntegrationHolderType)
    },
    bankName: String,
    bankCode: String,
    accountNumber: {
      type: String,
      index: true
    },
    routingNumber: String,
    swiftCode: String,
    iban: String,
    country: {
      type: String,
      index: true
    },
    currency: {
      type: String,
      index: true
    },
    virtualAccountNumber: String,
    virtualAccountType: String,
    chain: String,
    walletAddress: String,
    payoutType: String,
    network: String,
    status: {
      type: String,
      enum: Object.values(IntegrationAccountStatus),
      default: IntegrationAccountStatus.Active,
      index: true
    },
    isVerified: {
      type: Boolean,
      default: false
    },
    verificationStatus: String,
    whitelisted: {
      type: Boolean,
      default: false
    },
    whitelistedAccounts: [
      {
        itemId: String,
        accountNumber: String,
        accountName: String,
        bankId: String,
        bankCode: String,
        status: String,
        createdAt: Date,
        updatedAt: Date
      }
    ],
    balance: {
      available: Number,
      current: Number,
      currency: String
    },
    limits: {
      daily: Number,
      monthly: Number,
      perTransaction: Number,
      currency: String
    },
    providerData: {
      type: Schema.Types.Mixed,
      default: {}
    },
    raw: {
      type: Schema.Types.Mixed,
      default: {}
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true
    },
    isDeleted: {
      type: Boolean,
      default: false,
      index: true
    },
    isPrimary: {
      type: Boolean,
      default: false
    },
    environment: {
      type: String,
      enum: ['sandbox', 'production'],
      required: true,
      default: 'production',
      index: true
    }
  },
  {
    timestamps: true
  }
);

// Compound indexes for efficient queries
integrationAccountSchema.index({ workspaceId: 1, provider: 1, providerAccountId: 1 }, { unique: true });
integrationAccountSchema.index({ workspaceId: 1, accountType: 1 });
integrationAccountSchema.index({ userId: 1, provider: 1 });
integrationAccountSchema.index({ integrationUserId: 1, accountType: 1 });
integrationAccountSchema.index({ accountNumber: 1, provider: 1 });

// Instance methods
integrationAccountSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.__v;
  return obj;
};

const IntegrationAccount = mongoose.model<IntegrationAccountAttributes>('IntegrationAccount', integrationAccountSchema);
export default IntegrationAccount;
// Bank accounts / virtual accounts (used in GET /accounts)
