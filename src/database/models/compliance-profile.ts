// models/ComplianceProfile.ts
import { Schema, model, Types } from 'mongoose';
import { status } from '../../constants/compliance-profile';
export interface ComplianceProfileAttributes {
  _id: Types.ObjectId;
  workspaceId: Types.ObjectId;

  // 1. BUSINESS IDENTITY (for verification)
  businessName: string; // e.g., "LeviFinance Ltd"
  registrationNumber: string; // e.g., "RC123456" (Nigeria), "09876543" (UK)
  incorporationCountry: string; // ISO 3166-1 alpha-2 (e.g., "NG", "GB")
  businessType: string; // e.g., "private_limited", "llc", "sole_proprietorship"

  // 2. CONTACT DETAILS (for comms)
  contactEmail: string; // Primary contact email
  contactPhone: string; // e.g., "+2348012345678"
  supportEmail?: string; // Optional: support@levifinance.com

  // 3. VERIFICATION DOCUMENT (proof)
  incorporationDocument: {
    fileName: string; // e.g., "certificate_of_incorporation.pdf"
    fileUrl: string; // URL to stored file (e.g., S3, Cloudinary)
    uploadedAt: Date;
  };
  address: {
    street: String; // e.g., "123 Broad Street"
    city: String; // e.g., "Lagos"
    stateOrProvince: String; // e.g., "Lagos State"
    postalCode: String; // e.g., "101233"
    country: String; // ISO 3166-1 alpha-2, e.g., "NG"
  };

  // Compliance status
  status: status;
  verifiedAt?: Date;
}

const complianceProfileSchema = new Schema<ComplianceProfileAttributes>(
  {
    workspaceId: { type: Schema.Types.ObjectId, ref: 'Workspace', required: true, unique: true },

    // Business Identity
    businessName: { type: String, required: true },
    registrationNumber: { type: String, required: true },
    incorporationCountry: { type: String, required: true, uppercase: true },
    businessType: { type: String, required: true },

    // Contact Details
    contactEmail: { type: String, required: true, lowercase: true },
    contactPhone: { type: String, required: true },
    supportEmail: { type: String, lowercase: true },

    // Verification Document
    incorporationDocument: {
      fileName: { type: String, required: true },
      fileUrl: { type: String, required: true },
      uploadedAt: { type: Date, default: Date.now }
    },
    address: {
      street: { type: String, required: true },
      city: { type: String, required: true },
      stateOrProvince: { type: String, required: true },
      postalCode: { type: String, required: true },
      country: { type: String, required: true, uppercase: true }
    },
    status: { type: String, default: status.Pending },
    verifiedAt: { type: Date }
  },
  {
    timestamps: true
  }
);

const ComplianceProfile = model<ComplianceProfileAttributes>('ComplianceProfile', complianceProfileSchema);
export default ComplianceProfile;
