import mongoose, { Schema, Document, Types } from 'mongoose';
import {
  IntegrationProvider,
  IntegrationBeneficialOwnerOwnershipType,
  IntegrationBeneficialOwnerVerificationStatus
} from '../../../constants/integrations';

export interface IntegrationBeneficialOwnerAttributes extends Document {
  _id: Types.ObjectId;
  workspaceId: Types.ObjectId;
  integrationUserId: Types.ObjectId; // Reference to IntegrationUser (business)
  provider: IntegrationProvider.HifiBridge | IntegrationProvider.Graph;
  providerUboId: string; // UBO ID from the provider
  providerBusinessId?: string; // Business ID from provider

  // UBO personal information
  firstName: string;
  lastName: string;
  middleName?: string;
  dateOfBirth: string;
  nationality?: string;

  // Contact information
  email?: string;
  phone?: string;

  // Address information
  address?: {
    line1?: string;
    line2?: string;
    city?: string;
    state?: string;
    country?: string;
    postalCode?: string;
    zipCode?: string;
  };

  // Ownership details
  ownershipPercentage?: number;
  ownershipType?: IntegrationBeneficialOwnerOwnershipType;
  title?: string;
  role?: string;

  // Identification
  identificationNumber?: string;
  identificationType?: string;
  taxId?: string;
  ssn?: string;

  // Verification status
  verificationStatus?: IntegrationBeneficialOwnerVerificationStatus;
  kycStatus?: string;

  // Documents
  documentIds?: string[]; // Provider document IDs

  // Provider-specific data
  providerData?: {
    createdAt?: string;
    updatedAt?: string;
    personId?: string;
    isPoliticallyExposed?: boolean;
    isSanctioned?: boolean;
    [key: string]: any;
  };

  // Raw provider response
  raw?: any; // Stores the complete raw response from provider
  environment: 'sandbox' | 'production';
  // Status
  isActive: boolean;
  isDeleted: boolean;
  isPrimary?: boolean; // Mark if this is the primary/controlling owner

  createdAt?: Date;
  updatedAt?: Date;
}

const integrationBeneficialOwnerSchema = new Schema<IntegrationBeneficialOwnerAttributes>(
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
      enum: [IntegrationProvider.HifiBridge, IntegrationProvider.Graph],
      index: true
    },
    providerUboId: {
      type: String,
      required: true,
      index: true
    },
    providerBusinessId: String,
    firstName: {
      type: String,
      required: true
    },
    lastName: {
      type: String,
      required: true
    },
    middleName: String,
    dateOfBirth: {
      type: String,
      required: true
    },
    nationality: String,
    email: String,
    phone: String,
    address: {
      line1: String,
      line2: String,
      city: String,
      state: String,
      country: String,
      postalCode: String,
      zipCode: String
    },
    ownershipPercentage: {
      type: Number,
      min: 0,
      max: 100
    },
    ownershipType: {
      type: String
    },
    title: String,
    role: String,
    identificationNumber: String,
    identificationType: String,
    taxId: String,
    ssn: String,
    verificationStatus: {
      type: String,
      default: IntegrationBeneficialOwnerVerificationStatus.Pending,
      index: true
    },
    kycStatus: String,
    documentIds: [String],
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
    }
  },
  {
    timestamps: true
  }
);

// Compound indexes for efficient queries
integrationBeneficialOwnerSchema.index({ workspaceId: 1, provider: 1, providerUboId: 1 }, { unique: true });
integrationBeneficialOwnerSchema.index({ workspaceId: 1, verificationStatus: 1 });
integrationBeneficialOwnerSchema.index({ userId: 1, provider: 1 });
integrationBeneficialOwnerSchema.index({ integrationUserId: 1, isActive: 1 });
integrationBeneficialOwnerSchema.index({ providerBusinessId: 1, provider: 1 });

// Instance methods
integrationBeneficialOwnerSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.__v;
  return obj;
};

const IntegrationBeneficialOwner = mongoose.model<IntegrationBeneficialOwnerAttributes>(
  'IntegrationBeneficialOwner',
  integrationBeneficialOwnerSchema
);
export default IntegrationBeneficialOwner;
