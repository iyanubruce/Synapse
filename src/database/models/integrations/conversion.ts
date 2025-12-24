import mongoose, { Schema, Document, Types } from 'mongoose';
import {
  IntegrationProvider,
  IntegrationConversionType,
  IntegrationConversionStatus,
  IntegrationConversionRateType,
  IntegrationConversionInitiatedBy,
  IntegrationConversionExecutionMethod
} from '../../../constants/integrations';

export interface IntegrationConversionAttributes extends Document {
  _id: Types.ObjectId;
  workspaceId: Types.ObjectId;
  integrationUserId?: Types.ObjectId; // Reference to IntegrationUser model
  provider: IntegrationProvider;
  providerConversionId: string; // Conversion/Swap ID from the provider

  // Conversion type
  conversionType: IntegrationConversionType;

  // Source details
  sourceAmount: number;
  sourceCurrency: string;
  sourceAccountId?: string; // Provider account ID

  // Destination details
  destinationAmount: number;
  destinationCurrency: string;
  destinationAccountId?: string; // Provider account ID

  // Rate information
  exchangeRate: number;
  quotedRate?: number; // Rate quoted at initiation
  executedRate?: number; // Actual rate used
  rateType?: IntegrationConversionRateType;

  // Fees
  fee?: number;
  feeCurrency?: string;
  providerFee?: number;
  networkFee?: number;

  // Status
  status: IntegrationConversionStatus;

  // Transaction references
  sourceTransactionId?: string;
  destinationTransactionId?: string;
  integrationTransactionId?: Types.ObjectId; // Reference to IntegrationTransaction

  // Conversion details
  reference?: string;
  description?: string;
  purpose?: string;

  // Quote details
  quoteId?: string;
  quoteExpiresAt?: Date;
  quotedAt?: Date;

  // Execution details
  initiatedBy?: IntegrationConversionInitiatedBy;
  executionMethod?: IntegrationConversionExecutionMethod;

  // Provider-specific data
  providerData?: {
    createdAt?: string;
    updatedAt?: string;
    completedAt?: string;
    failedAt?: string;
    walletDetails?: any;
    [key: string]: any;
  };

  // Raw provider response
  raw?: any; // Stores the complete raw response from provider
  environment: 'sandbox' | 'production';

  // Timestamps
  initiatedAt?: Date;
  completedAt?: Date;
  failedAt?: Date;
  cancelledAt?: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

const integrationConversionSchema = new Schema<IntegrationConversionAttributes>(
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
    provider: {
      type: String,
      required: true,
      index: true
    },
    providerConversionId: {
      type: String,
      required: true,
      index: true
    },
    conversionType: {
      type: String,
      required: true,
      default: IntegrationConversionType.Conversion
    },
    sourceAmount: {
      type: Number,
      required: true
    },
    sourceCurrency: {
      type: String,
      required: true,
      uppercase: true,
      index: true
    },
    sourceAccountId: String,
    destinationAmount: {
      type: Number,
      required: true
    },
    destinationCurrency: {
      type: String,
      required: true,
      uppercase: true,
      index: true
    },
    destinationAccountId: String,
    exchangeRate: {
      type: Number,
      required: true
    },
    quotedRate: Number,
    executedRate: Number,
    rateType: {
      type: String
    },
    fee: Number,
    feeCurrency: String,
    providerFee: Number,
    networkFee: Number,
    status: {
      type: String,
      required: true,
      default: IntegrationConversionStatus.Pending,
      index: true
    },
    sourceTransactionId: String,
    destinationTransactionId: String,
    integrationTransactionId: {
      type: Schema.Types.ObjectId,
      ref: 'IntegrationTransaction'
    },
    reference: String,
    description: String,
    purpose: String,
    quoteId: String,
    quoteExpiresAt: Date,
    quotedAt: Date,
    initiatedBy: {
      type: String,
      default: IntegrationConversionInitiatedBy.User
    },
    executionMethod: {
      type: String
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
    initiatedAt: Date,
    completedAt: Date,
    failedAt: Date,
    cancelledAt: Date
  },
  {
    timestamps: true
  }
);

// Compound indexes for efficient queries
integrationConversionSchema.index({ workspaceId: 1, provider: 1, providerConversionId: 1 }, { unique: true });
integrationConversionSchema.index({ workspaceId: 1, status: 1, createdAt: -1 });
integrationConversionSchema.index({ userId: 1, provider: 1, createdAt: -1 });
integrationConversionSchema.index({ integrationUserId: 1, status: 1 });
integrationConversionSchema.index({ sourceCurrency: 1, destinationCurrency: 1, createdAt: -1 });
integrationConversionSchema.index({ status: 1, completedAt: -1 });
integrationConversionSchema.index({ quoteExpiresAt: 1, status: 1 });

// Instance methods
integrationConversionSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.__v;
  return obj;
};

const IntegrationConversion = mongoose.model<IntegrationConversionAttributes>(
  'IntegrationConversion',
  integrationConversionSchema
);
export default IntegrationConversion;
