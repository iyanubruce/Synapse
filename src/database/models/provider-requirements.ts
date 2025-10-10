import mongoose, { Schema, Document, Types } from 'mongoose';
import { Provider, RequirementStatus } from '../../constants/provider-requirements';
export interface ProviderRequirementAttributes extends Document {
  _id: Types.ObjectId;
  workspaceId: Types.ObjectId;
  provider: Provider;
  data: Record<string, any>; // Provider-specific KYB fields (e.g., ubo, docs, businessType)
  status: RequirementStatus;
  createdAt?: Date;
  updatedAt?: Date;
}

const providerRequirementSchema = new Schema<ProviderRequirementAttributes>(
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
    data: {
      type: Schema.Types.Mixed, // Flexible JSON-like object
      required: true,
      default: {}
    },
    status: {
      type: String,
      enum: Object.values(RequirementStatus),
      default: RequirementStatus.Pending
    }
  },
  {
    timestamps: true
  }
);

// Ensure one requirement per (workspace, provider)
providerRequirementSchema.index({ workspaceId: 1, provider: 1 }, { unique: true });

export const ProviderRequirement = mongoose.model<ProviderRequirementAttributes>(
  'ProviderRequirement',
  providerRequirementSchema
);
