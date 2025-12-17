import mongoose, { Schema, Document, Types } from 'mongoose';
import { OnboardingType } from '../../constants/provider';

export interface ProviderAttributes extends Document {
  _id: string;
  name: string;
  logoUrl: string;
  regions: string[];
  currencies: string[];
  chains?: string[];
  features: string[];
  accountTypes: string[];
  documentTypes: string[];
  kycRails?: string[];
  fees: Record<string, string | number>; // e.g., {"transactionFee": "variable", "accountCreation": 0.0}
  onboardingType: OnboardingType;
  isActive: boolean;
  strength: string;
}

const providerSchema = new Schema<ProviderAttributes>(
  {
    _id: { type: String, required: true }, // ← Critical: override _id type
    name: { type: String, required: true, unique: true },
    logoUrl: { type: String, required: false },
    regions: { type: [String], default: [] },
    currencies: { type: [String], default: [] },
    chains: { type: [String], default: [] },
    features: { type: [String], default: [] },
    accountTypes: { type: [String], default: [] },
    documentTypes: { type: [String], default: [] },
    kycRails: { type: [String], default: [] },
    fees: { type: Schema.Types.Mixed, default: {} },
    onboardingType: { type: String, default: OnboardingType.EMBEDDED },
    isActive: { type: Boolean, default: true },
    strength: { type: String, required: false }
  },
  {
    _id: false,
    timestamps: true
  }
);

const Provider = mongoose.model<ProviderAttributes>('Provider', providerSchema);

export default Provider;
