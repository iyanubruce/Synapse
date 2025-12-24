import mongoose, { Schema, Document, Types } from 'mongoose';
import { IntegrationProvider, IntegrationCardType, IntegrationCardStatus } from '../../../constants/integrations';

export interface IntegrationCardAttributes extends Document {
  _id: Types.ObjectId;
  workspaceId: Types.ObjectId;
  integrationUserId: Types.ObjectId; // Reference to IntegrationUser model
  provider: IntegrationProvider.Brails | IntegrationProvider.Graph;
  providerCardId: string; // Card ID from the provider
  cardType: IntegrationCardType;

  // Card holder information
  holderName?: string;
  cardUserId?: string; // Card user ID from provider (Brails)

  // Card details
  cardNumber?: string; // Masked or encrypted
  last4Digits?: string;
  expiryMonth?: string;
  expiryYear?: string;
  cvv?: string; // Should be encrypted if stored
  brand?: string; // Visa, Mastercard, etc.

  // Card status
  status?: IntegrationCardStatus;
  isFrozen?: boolean;
  isTerminated?: boolean;

  // Billing address
  billingAddress?: {
    line1?: string;
    line2?: string;
    city?: string;
    state?: string;
    country?: string;
    postalCode?: string;
    zipCode?: string;
  };

  // Card balance and limits
  balance?: {
    available?: number;
    current?: number;
    currency?: string;
  };

  limits?: {
    daily?: number;
    monthly?: number;
    perTransaction?: number;
    currency?: string;
  };

  // Card settings and security
  secureSettings?: {
    atmWithdrawal?: boolean;
    onlinePayment?: boolean;
    contactless?: boolean;
    posPayment?: boolean;
    foreignTransaction?: boolean;
  };

  // Card metadata
  currency?: string;
  country?: string;
  labelColor?: string; // For UI/display purposes
  labelName?: string; // Custom label/name for the card

  // Provider-specific data
  providerData?: {
    createdAt?: string;
    updatedAt?: string;
    accountId?: string;
    personId?: string;
    businessId?: string;
    cardProgramId?: string;
    reference?: string;
    pinSet?: boolean;
    [key: string]: any;
  };

  // Raw provider response
  raw?: any; // Stores the complete raw response from provider
  environment: 'sandbox' | 'production';

  // Card status
  isActive: boolean;
  isDeleted: boolean;
  isPrimary?: boolean; // Mark if this is the primary card

  // Timestamps
  activatedAt?: Date;
  frozenAt?: Date;
  terminatedAt?: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

const integrationCardSchema = new Schema<IntegrationCardAttributes>(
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
      enum: [IntegrationProvider.Brails, IntegrationProvider.Graph],
      index: true
    },
    providerCardId: {
      type: String,
      required: true,
      index: true
    },
    cardType: {
      type: String,
      required: true,
      default: IntegrationCardType.Virtual
    },
    holderName: String,
    cardUserId: String,
    cardNumber: String, // Should be encrypted
    last4Digits: {
      type: String,
      index: true
    },
    expiryMonth: String,
    expiryYear: String,
    cvv: String, // Should be encrypted
    brand: String,
    status: {
      type: String,
      default: IntegrationCardStatus.Active,
      index: true
    },
    isFrozen: {
      type: Boolean,
      default: false
    },
    isTerminated: {
      type: Boolean,
      default: false
    },
    billingAddress: {
      line1: String,
      line2: String,
      city: String,
      state: String,
      country: String,
      postalCode: String,
      zipCode: String
    },
    balance: {
      available: Number,
      current: Number,
      currency: String
    },
    limits: {
      daily: Number,
      monthly: Number,
      perTransaction: Number,
      currency: String
    },
    secureSettings: {
      atmWithdrawal: Boolean,
      onlinePayment: Boolean,
      contactless: Boolean,
      posPayment: Boolean,
      foreignTransaction: Boolean
    },
    currency: {
      type: String,
      index: true
    },
    country: String,
    labelColor: String,
    labelName: String,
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
    activatedAt: Date,
    frozenAt: Date,
    terminatedAt: Date
  },
  {
    timestamps: true
  }
);

// Compound indexes for efficient queries
integrationCardSchema.index({ workspaceId: 1, provider: 1, providerCardId: 1 }, { unique: true });
integrationCardSchema.index({ workspaceId: 1, cardType: 1 });
integrationCardSchema.index({ userId: 1, provider: 1 });
integrationCardSchema.index({ integrationUserId: 1, status: 1 });
integrationCardSchema.index({ last4Digits: 1, provider: 1 });

// Instance methods
integrationCardSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.__v;
  // Remove sensitive data from JSON output
  delete obj.cardNumber;
  delete obj.cvv;
  return obj;
};

const IntegrationCard = mongoose.model<IntegrationCardAttributes>('IntegrationCard', integrationCardSchema);
export default IntegrationCard;
