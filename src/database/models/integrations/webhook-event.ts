import mongoose, { Schema, Document, Types } from 'mongoose';
import {
  IntegrationProvider,
  IntegrationWebhookEventStatus,
  IntegrationWebhookEventCategory
} from '../../../constants/integrations';

export interface IntegrationWebhookEventAttributes extends Document {
  _id: Types.ObjectId;
  workspaceId: Types.ObjectId;
  provider: IntegrationProvider;

  // Event identification
  eventId: string; // Unique event ID from provider
  eventType: string; // Event type/name from provider
  eventCategory?: IntegrationWebhookEventCategory;

  // Related entities
  integrationUserId?: Types.ObjectId; // Reference to IntegrationUser model
  integrationAccountId?: Types.ObjectId; // Reference to IntegrationAccount model
  integrationCardId?: Types.ObjectId; // Reference to IntegrationCard model
  integrationTransactionId?: Types.ObjectId; // Reference to IntegrationTransaction model

  // Provider entity IDs
  providerUserId?: string;
  providerAccountId?: string;
  providerCardId?: string;
  providerTransactionId?: string;

  // Webhook details
  webhookUrl?: string; // The URL that received the webhook
  httpMethod?: string; // HTTP method used (usually POST)
  headers?: {
    [key: string]: string;
  };

  // Event payload
  payload: any; // The complete webhook payload

  // Processing status
  status: IntegrationWebhookEventStatus;
  processingAttempts?: number;
  lastProcessingError?: string;

  // Event metadata
  signature?: string; // Webhook signature for verification
  isVerified?: boolean; // Whether the webhook signature was verified
  ipAddress?: string; // IP address of the webhook sender
  userAgent?: string;

  // Idempotency
  isDuplicate?: boolean;
  duplicateOf?: Types.ObjectId; // Reference to original webhook event if duplicate

  // Response details
  responseStatus?: number; // HTTP status code sent in response
  responseBody?: any;
  responseSentAt?: Date;
  environment: 'sandbox' | 'production';

  // Timestamps
  receivedAt: Date; // When the webhook was received
  processedAt?: Date; // When processing completed
  failedAt?: Date; // When processing failed
  createdAt?: Date;
  updatedAt?: Date;
}

const integrationWebhookEventSchema = new Schema<IntegrationWebhookEventAttributes>(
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
    eventId: {
      type: String,
      required: true,
      index: true
    },
    eventType: {
      type: String,
      required: true,
      index: true
    },
    eventCategory: {
      type: String,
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
    integrationTransactionId: {
      type: Schema.Types.ObjectId,
      ref: 'IntegrationTransaction',
      index: true
    },
    providerUserId: String,
    providerAccountId: String,
    providerCardId: String,
    providerTransactionId: String,
    webhookUrl: String,
    httpMethod: String,
    headers: {
      type: Schema.Types.Mixed,
      default: {}
    },
    payload: {
      type: Schema.Types.Mixed,
      required: true
    },
    status: {
      type: String,
      required: true,
      default: IntegrationWebhookEventStatus.Pending,
      index: true
    },
    processingAttempts: {
      type: Number,
      default: 0
    },
    lastProcessingError: String,
    signature: String,
    isVerified: {
      type: Boolean,
      default: false
    },
    ipAddress: String,
    userAgent: String,
    isDuplicate: {
      type: Boolean,
      default: false,
      index: true
    },
    duplicateOf: {
      type: Schema.Types.ObjectId,
      ref: 'IntegrationWebhookEvent'
    },
    responseStatus: Number,
    responseBody: Schema.Types.Mixed,
    responseSentAt: Date,
    environment: {
      type: String,
      enum: ['sandbox', 'production'],
      required: true,
      default: 'production',
      index: true
    },
    receivedAt: {
      type: Date,
      required: true,
      default: Date.now,
      index: true
    },
    processedAt: Date,
    failedAt: Date
  },
  {
    timestamps: true
  }
);

// Compound indexes for efficient queries
integrationWebhookEventSchema.index({ provider: 1, eventId: 1 }, { unique: true });
integrationWebhookEventSchema.index({ workspaceId: 1, provider: 1, receivedAt: -1 });
integrationWebhookEventSchema.index({ workspaceId: 1, status: 1, receivedAt: -1 });
integrationWebhookEventSchema.index({ provider: 1, eventType: 1, receivedAt: -1 });
integrationWebhookEventSchema.index({ eventCategory: 1, status: 1 });
integrationWebhookEventSchema.index({ status: 1, processingAttempts: 1 });
integrationWebhookEventSchema.index({ providerTransactionId: 1, provider: 1 });
integrationWebhookEventSchema.index({ isDuplicate: 1, receivedAt: -1 });

// Instance methods
integrationWebhookEventSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.__v;
  return obj;
};

// Static method to find unprocessed events
integrationWebhookEventSchema.statics.findUnprocessed = function (limit = 100) {
  return this.find({
    status: { $in: ['pending', 'failed'] },
    processingAttempts: { $lt: 5 } // Max 5 retry attempts
  })
    .sort({ receivedAt: 1 })
    .limit(limit);
};

const IntegrationWebhookEvent = mongoose.model<IntegrationWebhookEventAttributes>(
  'IntegrationWebhookEvent',
  integrationWebhookEventSchema
);
export default IntegrationWebhookEvent;
