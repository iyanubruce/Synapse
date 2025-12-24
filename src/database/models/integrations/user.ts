import mongoose, { Schema, Document, Types } from 'mongoose';
import { IntegrationProvider, IntegrationUserType } from '../../../constants/integrations';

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
  ownerId?: string;
  industry?: string;
  dof?: string;
  serviceInformation?: any;
  beneficialOwnersInfo?: any;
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

  // Provider-specific data
  wallets?: any;

  // Raw provider response (handles all provider-specific data)
  raw?: any;
  environment: 'sandbox' | 'production';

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
    ownerId: String,
    industry: String,
    dof: String,
    serviceInformation: {
      type: Schema.Types.Mixed,
      default: {}
    },
    beneficialOwnersInfo: {
      type: Schema.Types.Mixed,
      default: {}
    },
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
    wallets: {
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

// Instance methods
integrationUserSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.__v;
  return obj;
};

const IntegrationUser = mongoose.model<IntegrationUserAttributes>('IntegrationUser', integrationUserSchema);
export default IntegrationUser;
