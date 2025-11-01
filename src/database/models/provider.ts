import mongoose, { Schema, Document, Types } from 'mongoose';
import { OnboardingType } from '../../constants/provider';

export interface ProviderAttributes extends Document {
  _id: string;
  name: string;
  logoUrl: string;
  description: string;
  currencies: string[];
  features: string[];
  fees: Record<string, string | number>; // e.g., {"withdrawal": "1%", "deposit": "0.5%"}
  onboardingType: OnboardingType; // or "oauth", "manual"
  isActive: boolean;
}

const providerSchema = new Schema<ProviderAttributes>(
  {
    _id: { type: String, required: true }, // ← Critical: override _id type
    name: { type: String, required: true, unique: true },
    logoUrl: { type: String, required: false },
    description: { type: String, required: false },
    currencies: { type: [String], default: [] },
    features: { type: [String], default: [] },
    fees: { type: Schema.Types.Mixed, default: {} },
    onboardingType: { type: String, default: OnboardingType.EMBEDDED },
    isActive: { type: Boolean, default: true }
  },
  {
    _id: false,
    timestamps: true
  }
);

const Provider = mongoose.model<ProviderAttributes>('Provider', providerSchema);

export default Provider;
