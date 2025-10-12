// models/ApiLog.ts

import mongoose, { Schema, Document, Types } from 'mongoose';

export interface ApiLogAttributes extends Document {
  _id: Types.ObjectId;
  workspaceId: Types.ObjectId;
  provider: string;
  endpoint: string;
  statusCode: number;
  latencyMs: number;
  timestamp?: Date;
}

const apiLogSchema = new Schema<ApiLogAttributes>(
  {
    workspaceId: { type: Schema.Types.ObjectId, ref: 'Workspace', required: true },
    provider: { type: String, required: true },
    endpoint: { type: String, required: true },
    statusCode: { type: Number, required: true },
    latencyMs: { type: Number, required: true },
    timestamp: { type: Date, default: Date.now }
  },
  { timestamps: true }
);

const ApiLog = mongoose.model<ApiLogAttributes>('ApiLog', apiLogSchema);

export default ApiLog;
