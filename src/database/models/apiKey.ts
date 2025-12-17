import mongoose, { Schema, Document, Types } from 'mongoose';
import { ApiKeyType } from '../../constants/api-key';

export interface ApiKeyAttributes extends Document {
  workspaceId: Types.ObjectId;
  name: string;
  hashedKey: string;
  permissions: string[];
  type: ApiKeyType;
  lastUsedAt: Date;
  isActive: boolean;
}

const ApiKeySchema = new Schema<ApiKeyAttributes>(
  {
    workspaceId: { type: Schema.Types.ObjectId, ref: 'Workspace', required: true },
    name: { type: String, default: 'API Key' },
    hashedKey: { type: String, required: true },
    permissions: { type: [String], default: [] },
    type: { type: String, default: ApiKeyType.sandbox },
    lastUsedAt: { type: Date, default: null },
    isActive: { type: Boolean, default: true }
  },
  {
    timestamps: true
  }
);

const ApiKey = mongoose.model<ApiKeyAttributes>('ApiKey', ApiKeySchema);

export default ApiKey;
