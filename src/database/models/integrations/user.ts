import mongoose, { Schema, Document, Types } from 'mongoose';
import {
  IntegrationProvider,
  IntegrationUserType,
  IntegrationKycStatus,
  IntegrationKycLevel
} from '../../../constants/integrations';

export interface IntegrationUserAttributes extends Document {
  _id: Types.ObjectId;
  workspaceId: Types.ObjectId;
  provider: IntegrationProvider;
  providerUserId: string; // User ID from the provider
  userType: IntegrationUserType;
  email: string;

  // Individual user fields
  firstName?: string;
  lastName?: string;
  middleName?: string;

  // Business user fields
  businessName?: string;
  businessType?: string;

  // Common fields
  phone?: string;
  dateOfBirth?: string;
  country?: string;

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

  // KYC/Verification status
  kycStatus?: IntegrationKycStatus;
  kycLevel?: IntegrationKycLevel;
  verificationStatus?: string;

  // Provider-specific data
  wallets?: {
    [chain: string]: {
      address?: string;
    };
  };

  // Metadata from provider
  providerData?: {
    createdAt?: string;
    updatedAt?: string;
    status?: string;
    customerId?: string;
    [key: string]: any;
  };

  // Raw provider response
  raw?: any; // Stores the complete raw response from provider

  // Account status
  isActive: boolean;
  isDeleted: boolean;

  createdAt?: Date;
  updatedAt?: Date;
}

const integrationUserSchema = new Schema<IntegrationUserAttributes>(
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
    providerUserId: {
      type: String,
      required: true,
      index: true
    },
    userType: {
      type: String,
      required: true
    },
    email: {
      type: String,
      required: true,
      index: true
    },
    firstName: String,
    lastName: String,
    middleName: String,
    businessName: String,
    businessType: String,
    phone: String,
    dateOfBirth: String,
    country: String,
    address: {
      line1: String,
      line2: String,
      city: String,
      state: String,
      country: String,
      postalCode: String,
      zipCode: String
    },
    kycStatus: {
      type: String
    },
    kycLevel: {
      type: String
    },
    verificationStatus: String,
    wallets: {
      type: Schema.Types.Mixed, // Payout & Beneficiary Management (CORE UNIFIED ENDPOINTS)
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
    collection: 'integration_users'
  }
);

// Compound indexes for efficient queries
integrationUserSchema.index({ workspaceId: 1, provider: 1, providerUserId: 1 }, { unique: true });
integrationUserSchema.index({ workspaceId: 1, email: 1 });
integrationUserSchema.index({ userId: 1, provider: 1 });

// Instance methods
integrationUserSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.__v;
  return obj;
};

const IntegrationUser = mongoose.model<IntegrationUserAttributes>('IntegrationUser', integrationUserSchema);
export default IntegrationUser;
