import mongoose, { Schema, Document, Types } from 'mongoose';
import { ApiMode } from '../../constants/api-credentials';

export interface ApiCredentialsAttributes extends Document {
  _id: Types.ObjectId;
  workspaceId: Types.ObjectId;
  mode: ApiMode;
  clientId: string;
  clientSecretHash: string;
  createdAt?: Date;
  updatedAt?: Date;
}

const apiCredentialsSchema = new Schema<ApiCredentialsAttributes>(
  {
    workspaceId: { type: Schema.Types.ObjectId, ref: 'Workspace', required: true },
    mode: { type: String, required: true },
    clientId: { type: String, required: true, unique: true },
    clientSecretHash: { type: String, required: true }
  },
  { timestamps: true }
);

const ApiCredentials = mongoose.model<ApiCredentialsAttributes>('ApiCredentials', apiCredentialsSchema);

export default ApiCredentials;
