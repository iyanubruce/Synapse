// models/ProviderLink.ts
import mongoose, { Schema, Document, Types } from 'mongoose';
import { ProviderLinkStatus } from '../../constants/provider-link';

export interface ProviderLinkAttributes extends Document {
  _id: Types.ObjectId;
  workspaceId: Types.ObjectId;
  providerId: string;
  credentialsEncrypted?: string; // AES-encrypted JSON
  status: ProviderLinkStatus;
  createdAt?: Date;
  updatedAt?: Date;
}

const providerLinkSchema = new Schema<ProviderLinkAttributes>(
  {
    workspaceId: { type: Schema.Types.ObjectId, ref: 'Workspace', required: true },
    providerId: { type: String, ref: 'Provider', required: true },
    credentialsEncrypted: { type: String, required: false }, // AES-encrypted JSON
    status: { type: String, default: ProviderLinkStatus.Pending }
  },
  { timestamps: true }
);

// Ensure one link per (workspace, provider)
providerLinkSchema.index({ workspaceId: 1, provider: 1 }, { unique: true });

const ProviderLink = mongoose.model<ProviderLinkAttributes>('ProviderLink', providerLinkSchema);

export default ProviderLink;
