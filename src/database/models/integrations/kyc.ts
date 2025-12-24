import mongoose, { Schema, Document, Types } from 'mongoose';
import { IntegrationProvider, IntegrationKycStatus, IntegrationKycLevel } from '../../../constants/integrations';

export interface IntegrationKycAttributes extends Document {
  _id: Types.ObjectId;
  workspaceId: Types.ObjectId;
  userId: Types.ObjectId; // Reference to IntegrationUser
  provider: IntegrationProvider;
  providerUserId: string; // User ID from the provider

  // KYC Status and Level
  kycStatus: IntegrationKycStatus;
  kycLevel?: IntegrationKycLevel;
  verificationStatus?: string;

  // ID Verification fields (from Graph PersonRecord)
  idType?: string;
  idNumber?: string;
  idCountry?: string;
  idUpload?: string;
  idUploadType?: string;

  // Bank ID verification (from Graph PersonRecord)
  bankIdNumber?: string;
  bankIdType?: string;

  // Rails (for HiFi Bridge)
  rails?: string[];

  // KYC Submission tracking
  submittedAt?: Date;
  reviewedAt?: Date;
  lastUpdated?: Date;
  // Requirements tracking
  requiredDocuments?: Array<{
    documentType: string;
    subTypes?: string[];
    required?: boolean;
    submitted?: boolean;
    verified?: boolean;
    maxFiles?: number;
  }>;
  providerData?: {
    [key: string]: any;
  };
  requiredFields?: Array<{
    field: string;
    required?: boolean;
    completed?: boolean;
  }>;

  // Questionnaires (for compliance)
  questionnaires?: Array<{
    id: string;
    title?: string;
    completed?: boolean;
    completedAt?: Date;
    responses?: Record<string, any>;
  }>;

  // Review and rejection details
  reviewDetails?: {
    answer?: string; // 'APPROVED', 'REJECTED', 'RFI'
    rejectType?: string;
    rejectReason?: string;
    reviewedBy?: string;
    notes?: string;
  };

  // Raw provider KYC response (handles all provider-specific KYC data)
  raw?: any;
  environment: 'sandbox' | 'production';

  // Status flags
  isActive: boolean;
  isDeleted: boolean;

  createdAt?: Date;
  updatedAt?: Date;
}

const integrationKycSchema = new Schema<IntegrationKycAttributes>(
  {
    workspaceId: {
      type: Schema.Types.ObjectId,
      ref: 'Workspace',
      required: true,
      index: true
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'IntegrationUser',
      required: true,
      index: true
    },
    provider: {
      type: String,
      required: true,
      index: true
    },
    providerUserId: {
      type: String,
      required: true,
      index: true
    },
    kycStatus: {
      type: String,
      required: true,
      index: true
    },
    kycLevel: {
      type: String
    },
    idType: String,
    idNumber: String,
    idCountry: String,
    idUpload: String,
    idUploadType: String,
    bankIdNumber: String,
    bankIdType: String,
    verificationStatus: String,
    rails: [String],
    submittedAt: Date,
    reviewedAt: Date,
    lastUpdated: Date,
    requiredDocuments: [
      {
        documentType: String,
        subTypes: [String],
        required: Boolean,
        submitted: Boolean,
        verified: Boolean,
        maxFiles: Number
      }
    ],
    providerData: {
      type: Schema.Types.Mixed,
      default: {}
    },
    requiredFields: [
      {
        field: String,
        required: Boolean,
        completed: Boolean
      }
    ],
    questionnaires: [
      {
        id: String,
        title: String,
        completed: Boolean,
        completedAt: Date,
        responses: Schema.Types.Mixed
      }
    ],
    reviewDetails: {
      answer: String,
      rejectType: String,
      rejectReason: String,
      reviewedBy: String,
      notes: String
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
      default: true
    },
    isDeleted: {
      type: Boolean,
      default: false
    }
  },
  {
    timestamps: true,
    collection: 'integration_kyc'
  }
);

// Compound indexes for efficient queries
integrationKycSchema.index({ workspaceId: 1, provider: 1, providerUserId: 1 }, { unique: true });
integrationKycSchema.index({ userId: 1, provider: 1 });
integrationKycSchema.index({ workspaceId: 1, kycStatus: 1 });
integrationKycSchema.index({ workspaceId: 1, provider: 1, kycStatus: 1 });

// Instance methods
integrationKycSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.__v;
  return obj;
};

const IntegrationKyc = mongoose.model<IntegrationKycAttributes>('IntegrationKyc', integrationKycSchema);
export default IntegrationKyc;
