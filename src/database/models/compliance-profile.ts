import mongoose, { Schema, Document, Types } from 'mongoose';
import { status } from '../../constants/compliance-profile';

export interface ComplianceProfileAttributes extends Document {
  _id: Types.ObjectId;
  workspaceId: Types.ObjectId;
  businessName: string;
  registrationNumber: string;
  incorporationCountry: string; // ISO 3166-1 alpha-2 (e.g., 'NG', 'GB')
  businessType: string; // e.g., 'private_limited', 'llc', 'sole_proprietorship'
  address: {
    street: string;
    city: string;
    postalCode: string;
    country: string; // ISO 3166-1 alpha-2
  };
  directors: Array<{
    fullName: string;
    nationality: string; // ISO 3166-1 alpha-2
    dateOfBirth: Date | null;
    role: string; // e.g., 'director', 'ubo'
  }>;
  status: status;
  createdAt?: Date;
  updatedAt?: Date;
}

const complianceProfileSchema = new Schema<ComplianceProfileAttributes>(
  {
    workspaceId: {
      type: Schema.Types.ObjectId,
      ref: 'Workspace',
      required: true,
      unique: true, // One KYB per workspace
      index: true
    },
    businessName: { type: String, required: true },
    registrationNumber: { type: String, required: true, unique: true },
    incorporationCountry: { type: String, required: true },
    businessType: { type: String, required: true },
    address: {
      street: { type: String, required: true },
      city: { type: String, required: true },
      postalCode: { type: String, required: true },
      country: { type: String, required: true }
    },
    directors: [
      {
        fullName: { type: String, required: true },
        nationality: { type: String, required: true },
        dateOfBirth: { type: Date, required: true },
        role: { type: String, required: true }
      }
    ],
    status: {
      type: String,
      default: status.Pending
    }
  },
  {
    timestamps: true
  }
);

const ComplianceProfile = mongoose.model<ComplianceProfileAttributes>('ComplianceProfile', complianceProfileSchema);

export default ComplianceProfile;
