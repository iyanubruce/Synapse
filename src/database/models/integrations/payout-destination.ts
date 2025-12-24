import mongoose, { Schema, Document, Types } from 'mongoose';
import {
  IntegrationProvider,
  IntegrationPayoutDestinationType,
  IntegrationPayoutDestinationStatus,
  IntegrationHolderType
} from '../../../constants/integrations';

export interface IntegrationPayoutDestinationAttributes extends Document {
  _id: Types.ObjectId;
  workspaceId: Types.ObjectId;
  integrationUserId?: Types.ObjectId; // Reference to IntegrationUser model
  provider: IntegrationProvider;
  providerDestinationId: string; // Destination/Beneficiary ID from the provider
  destinationType: IntegrationPayoutDestinationType;
  sourceAccountId: Types.ObjectId;
  // Beneficiary information
  beneficiaryName?: string;
  beneficiaryEmail?: string;
  beneficiaryPhone?: string;
  beneficiaryType?: IntegrationHolderType;

  // Bank account details
  bankName?: string;
  bankCode?: string;
  accountNumber?: string;
  accountName?: string;
  routingNumber?: string;
  swiftCode?: string;
  iban?: string;

  // Mobile money details
  mobileMoneyProvider?: string;
  mobileMoneyNumber?: string;

  // Wallet details
  walletAddress?: string;
  walletType?: string;
  chain?: string;

  // Location details
  country: string;
  currency: string;

  // Destination status
  status: IntegrationPayoutDestinationStatus;
  verificationStatus?: string;
  isVerified?: boolean;
  verifiedAt?: Date;

  // Reference and metadata
  reference?: string;
  label?: string; // User-defined label for the destination
  notes?: string;

  // Usage tracking
  lastUsedAt?: Date;
  totalPayoutsCount?: number;
  totalPayoutsAmount?: number;

  // Provider-specific data
  providerData?: {
    createdAt?: string;
    updatedAt?: string;
    customerId?: string;
    personId?: string;
    businessId?: string;
    destinationDetails?: any;
    [key: string]: any;
  };

  // Raw provider response
  raw?: any; // Stores the complete raw response from provider
  environment: 'sandbox' | 'production';

  // Status
  isActive: boolean;
  isDeleted: boolean;
  isPrimary?: boolean; // Mark if this is the primary destination
  isFavorite?: boolean; // User can mark favorites

  createdAt?: Date;
  updatedAt?: Date;
}

const integrationPayoutDestinationSchema = new Schema<IntegrationPayoutDestinationAttributes>(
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
      // required: true,
      index: true
    },
    provider: {
      type: String,
      required: true,
      index: true
    },
    providerDestinationId: {
      type: String,
      required: true,
      index: true
    },
    destinationType: {
      type: String,
      required: true,
      index: true
    },
    sourceAccountId: {
      type: Schema.Types.ObjectId,
      ref: 'IntegrationAccount',
      index: true
    },
    // Beneficiary Information
    beneficiaryName: String,
    beneficiaryEmail: String,
    beneficiaryPhone: String,
    beneficiaryType: {
      type: String
    },
    bankName: String,
    bankCode: String,
    accountNumber: {
      type: String,
      index: true
    },
    accountName: String,
    routingNumber: String,
    swiftCode: String,
    iban: String,
    mobileMoneyProvider: String,
    mobileMoneyNumber: String,
    walletAddress: String,
    walletType: String,
    chain: String,
    country: {
      type: String,
      required: true,
      index: true
    },
    currency: {
      type: String,
      required: true,
      index: true
    },
    status: {
      type: String,
      required: true,
      default: IntegrationPayoutDestinationStatus.Pending,
      index: true
    },
    verificationStatus: String,
    isVerified: {
      type: Boolean,
      default: false
    },
    verifiedAt: Date,
    reference: String,
    label: String,
    notes: String,
    lastUsedAt: Date,
    totalPayoutsCount: {
      type: Number,
      default: 0
    },
    totalPayoutsAmount: {
      type: Number,
      default: 0
    },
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
    isFavorite: {
      type: Boolean,
      default: false
    }
  },
  {
    timestamps: true
  }
);

// Compound indexes for efficient queries
integrationPayoutDestinationSchema.index({ workspaceId: 1, provider: 1, providerDestinationId: 1 });
integrationPayoutDestinationSchema.index({ workspaceId: 1, destinationType: 1, status: 1 });
integrationPayoutDestinationSchema.index({ userId: 1, provider: 1 });
integrationPayoutDestinationSchema.index({ integrationUserId: 1, isActive: 1 });
integrationPayoutDestinationSchema.index({ country: 1, currency: 1 });
integrationPayoutDestinationSchema.index({ accountNumber: 1, provider: 1 });

// Instance methods
integrationPayoutDestinationSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.__v;
  return obj;
};

const IntegrationPayoutDestination = mongoose.model<IntegrationPayoutDestinationAttributes>(
  'IntegrationPayoutDestination',
  integrationPayoutDestinationSchema
);
export default IntegrationPayoutDestination;
