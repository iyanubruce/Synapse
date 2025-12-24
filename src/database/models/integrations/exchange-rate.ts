import mongoose, { Schema, Document, Types } from 'mongoose';
import { IntegrationProvider, IntegrationExchangeRateType } from '../../../constants/integrations';

export interface IntegrationExchangeRateAttributes extends Document {
  _id: Types.ObjectId;
  workspaceId: Types.ObjectId;
  provider: IntegrationProvider;

  // Currency pair
  sourceCurrency: string;
  destinationCurrency: string;

  // Rate details
  rate: number;
  inverseRate?: number; // 1/rate for convenience

  // Rate type and metadata
  rateType?: IntegrationExchangeRateType;
  markup?: number; // Provider markup percentage

  // Provider rate information
  providerRate?: number; // Original rate from provider before markup
  providerMarkup?: number;

  // Validity period
  validFrom: Date;
  validUntil?: Date;
  isActive: boolean;

  // Usage tracking
  usageCount?: number; // How many times this rate was used
  totalVolumeConverted?: number; // Total amount converted at this rate

  // Provider-specific data
  providerData?: {
    rateId?: string;
    quotedAt?: string;
    expiresAt?: string;
    spread?: number;
    [key: string]: any;
  };
  environment: 'sandbox' | 'production';

  // Raw provider response
  raw?: any; // Stores the complete raw response from provider

  createdAt?: Date;
  updatedAt?: Date;
}

const integrationExchangeRateSchema = new Schema<IntegrationExchangeRateAttributes>(
  {
    workspaceId: {
      type: Schema.Types.ObjectId,
      ref: 'Workspace',
      required: true,
      index: true
    },
    provider: {
      type: String,
      required: true,
      enum: Object.values(IntegrationProvider),
      index: true
    },
    sourceCurrency: {
      type: String,
      required: true,
      uppercase: true,
      index: true
    },
    destinationCurrency: {
      type: String,
      required: true,
      uppercase: true,
      index: true
    },
    rate: {
      type: Number,
      required: true
    },
    inverseRate: Number,
    rateType: {
      type: String,
      enum: Object.values(IntegrationExchangeRateType)
    },
    markup: Number,
    providerRate: Number,
    providerMarkup: Number,
    validFrom: {
      type: Date,
      required: true,
      index: true
    },
    validUntil: {
      type: Date,
      index: true
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true
    },
    usageCount: {
      type: Number,
      default: 0
    },
    totalVolumeConverted: {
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
    }
  },
  {
    timestamps: true
  }
);

// Compound indexes for efficient queries
integrationExchangeRateSchema.index({ provider: 1, sourceCurrency: 1, destinationCurrency: 1, validFrom: -1 });
integrationExchangeRateSchema.index({ workspaceId: 1, sourceCurrency: 1, destinationCurrency: 1, isActive: 1 });
integrationExchangeRateSchema.index({ validFrom: 1, validUntil: 1, isActive: 1 });
integrationExchangeRateSchema.index({ createdAt: -1 });

// Instance methods
integrationExchangeRateSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.__v;
  return obj;
};

// Static method to get current rate
integrationExchangeRateSchema.statics.getCurrentRate = function (
  workspaceId: Types.ObjectId,
  provider: string,
  sourceCurrency: string,
  destinationCurrency: string
) {
  const now = new Date();
  return this.findOne({
    workspaceId,
    provider,
    sourceCurrency: sourceCurrency.toUpperCase(),
    destinationCurrency: destinationCurrency.toUpperCase(),
    isActive: true,
    validFrom: { $lte: now },
    $or: [{ validUntil: { $exists: false } }, { validUntil: { $gte: now } }]
  }).sort({ validFrom: -1 });
};

const IntegrationExchangeRate = mongoose.model<IntegrationExchangeRateAttributes>(
  'IntegrationExchangeRate',
  integrationExchangeRateSchema
);
export default IntegrationExchangeRate;
