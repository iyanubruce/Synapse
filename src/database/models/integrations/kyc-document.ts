import mongoose, { Schema, Document, Types } from 'mongoose';
import {
  IntegrationProvider,
  IntegrationKycDocumentType,
  IntegrationKycDocumentSubType,
  IntegrationKycDocumentCategory,
  IntegrationKycDocumentStatus,
  IntegrationKycDocumentEntityType
} from '../../../constants/integrations';

export interface IntegrationKycDocumentAttributes extends Document {
  _id: Types.ObjectId;
  workspaceId: Types.ObjectId;
  integrationUserId: Types.ObjectId; // Reference to IntegrationUser model
  provider: IntegrationProvider;
  providerDocumentId: string; // Document ID from the provider

  // Document classification
  documentType: IntegrationKycDocumentType;
  documentSubType?: IntegrationKycDocumentSubType;
  documentCategory?: IntegrationKycDocumentCategory;

  // Document details
  documentNumber?: string;
  issuingCountry?: string;
  issuingAuthority?: string;
  issueDate?: string;
  expiryDate?: string;

  // File information
  fileName?: string;
  fileUrl?: string;
  fileSize?: number;
  mimeType?: string;
  fileHash?: string; // For integrity verification

  // Verification status
  status: IntegrationKycDocumentStatus;
  verificationStatus?: string;
  verificationNotes?: string;
  verifiedAt?: Date;
  rejectionReason?: string;

  // Entity association (for business documents)
  entityType?: IntegrationKycDocumentEntityType;
  entityId?: string; // Provider entity ID (person_id, business_id, ubo_id)

  // OCR/Extracted data
  extractedData?: {
    fullName?: string;
    dateOfBirth?: string;
    address?: string;
    documentNumber?: string;
    [key: string]: any;
  };

  // Provider-specific data
  providerData?: {
    createdAt?: string;
    updatedAt?: string;
    verifiedAt?: string;
    reviewedBy?: string;
    tags?: string[];
    [key: string]: any;
  };

  // Raw provider response
  raw?: any; // Stores the complete raw response from provider

  // Document status
  isActive: boolean;
  isDeleted: boolean;
  environment: 'sandbox' | 'production';

  // Timestamps
  uploadedAt?: Date;
  submittedAt?: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

const integrationKycDocumentSchema = new Schema<IntegrationKycDocumentAttributes>(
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
      index: true
    },
    providerDocumentId: {
      type: String,
      required: true,
      index: true
    },
    documentType: {
      type: String,
      required: true,
      index: true
    },
    documentSubType: {
      type: String
    },
    documentCategory: {
      type: String,
      index: true
    },
    documentNumber: String,
    issuingCountry: String,
    issuingAuthority: String,
    issueDate: String,
    expiryDate: String,
    fileName: String,
    fileUrl: String,
    fileSize: Number,
    mimeType: String,
    fileHash: String,
    status: {
      type: String,
      required: true,
      default: IntegrationKycDocumentStatus.Pending,
      index: true
    },
    verificationStatus: String,
    verificationNotes: String,
    verifiedAt: Date,
    rejectionReason: String,
    entityType: {
      type: String
    },
    entityId: String,
    extractedData: {
      type: Schema.Types.Mixed,
      default: {}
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
    uploadedAt: Date,
    submittedAt: Date
  },
  {
    timestamps: true
  }
);

// Compound indexes for efficient queries
integrationKycDocumentSchema.index({ workspaceId: 1, provider: 1, providerDocumentId: 1 });
integrationKycDocumentSchema.index({ workspaceId: 1, documentType: 1, status: 1 });
integrationKycDocumentSchema.index({ userId: 1, provider: 1 });
integrationKycDocumentSchema.index({ integrationUserId: 1, documentType: 1 });
integrationKycDocumentSchema.index({ status: 1, createdAt: -1 });
integrationKycDocumentSchema.index({ entityId: 1, provider: 1 });

// Instance methods
integrationKycDocumentSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.__v;
  return obj;
};

const IntegrationKycDocument = mongoose.model<IntegrationKycDocumentAttributes>(
  'IntegrationKycDocument',
  integrationKycDocumentSchema
);
export default IntegrationKycDocument;
