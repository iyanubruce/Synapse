import mongoose, { Schema, Document, Types } from 'mongoose';
import { IntegrationProvider, IntegrationProviderEnvironment } from '../../../constants/integrations';

export interface IntegrationProviderConfigAttributes extends Document {
  _id: Types.ObjectId;
  workspaceId: Types.ObjectId;
  provider: IntegrationProvider;

  // Configuration status
  isEnabled: boolean;
  environment: IntegrationProviderEnvironment;

  // API credentials (should be encrypted)
  credentials: {
    apiKey?: string;
    secretKey?: string;
    publicKey?: string;
    clientId?: string;
    clientSecret?: string;
    accessToken?: string;
    refreshToken?: string;
    [key: string]: any;
  };

  // API endpoints
  baseUrl?: string;
  webhookUrl?: string;
  callbackUrl?: string;

  // Webhook configuration
  webhookSecret?: string; // For signature verification
  webhookEvents?: string[]; // Subscribed events

  // Feature flags
  features?: {
    kyc?: boolean;
    cards?: boolean;
    payouts?: boolean;
    virtualAccounts?: boolean;
    swaps?: boolean;
    wallets?: boolean;
    [key: string]: boolean | undefined;
  };

  // Rate limiting
  rateLimits?: {
    requestsPerSecond?: number;
    requestsPerMinute?: number;
    requestsPerHour?: number;
    requestsPerDay?: number;
  };

  // Default settings
  defaultCurrency?: string;
  defaultCountry?: string;
  autoSync?: boolean; // Auto-sync data from provider
  syncFrequency?: number; // In minutes

  // Notification settings
  notifications?: {
    email?: string[];
    webhookFailures?: boolean;
    transactionAlerts?: boolean;
    kycUpdates?: boolean;
  };

  // Provider-specific settings
  providerSettings?: {
    [key: string]: any;
  };

  // Usage tracking
  lastSyncAt?: Date;
  lastWebhookAt?: Date;
  totalApiCalls?: number;
  totalWebhooksReceived?: number;

  // Status
  isActive: boolean;
  activatedAt?: Date;
  deactivatedAt?: Date;

  createdAt?: Date;
  updatedAt?: Date;
}

const integrationProviderConfigSchema = new Schema<IntegrationProviderConfigAttributes>(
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
      index: true
    },
    isEnabled: {
      type: Boolean,
      default: true,
      index: true
    },
    environment: {
      type: String,
      required: true,
      enum: Object.values(IntegrationProviderEnvironment),
      default: IntegrationProviderEnvironment.Test
    },
    credentials: {
      type: Schema.Types.Mixed,
      required: true
    },
    baseUrl: String,
    webhookUrl: String,
    callbackUrl: String,
    webhookSecret: String,
    webhookEvents: [String],
    features: {
      type: Schema.Types.Mixed,
      default: {}
    },
    rateLimits: {
      requestsPerSecond: Number,
      requestsPerMinute: Number,
      requestsPerHour: Number,
      requestsPerDay: Number
    },
    defaultCurrency: {
      type: String,
      uppercase: true
    },
    defaultCountry: {
      type: String,
      uppercase: true
    },
    autoSync: {
      type: Boolean,
      default: false
    },
    syncFrequency: {
      type: Number,
      default: 60 // 60 minutes
    },
    notifications: {
      email: [String],
      webhookFailures: Boolean,
      transactionAlerts: Boolean,
      kycUpdates: Boolean
    },
    providerSettings: {
      type: Schema.Types.Mixed,
      default: {}
    },
    lastSyncAt: Date,
    lastWebhookAt: Date,
    totalApiCalls: {
      type: Number,
      default: 0
    },
    totalWebhooksReceived: {
      type: Number,
      default: 0
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true
    },
    activatedAt: Date,
    deactivatedAt: Date
  },
  {
    timestamps: true
  }
);

// Compound indexes for efficient queries
integrationProviderConfigSchema.index({ workspaceId: 1, provider: 1 }, { unique: true });
integrationProviderConfigSchema.index({ workspaceId: 1, isEnabled: 1 });
integrationProviderConfigSchema.index({ provider: 1, environment: 1 });

// Instance methods
integrationProviderConfigSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.__v;
  // Remove sensitive data from JSON output
  if (obj.credentials) {
    obj.credentials = { configured: true };
  }
  delete obj.webhookSecret;
  return obj;
};

const IntegrationProviderConfig = mongoose.model<IntegrationProviderConfigAttributes>(
  'IntegrationProviderConfig',
  integrationProviderConfigSchema
);
export default IntegrationProviderConfig;
