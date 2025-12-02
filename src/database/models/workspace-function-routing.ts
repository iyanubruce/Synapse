// src/models/WorkspaceFunctionRouting.ts
import { Schema, model, Types } from 'mongoose';
import { validFunctions } from '../../validations/routing';

export interface WorkspaceFunctionRoutingAttributes {
  _id: Types.ObjectId;
  workspaceId: Types.ObjectId;
  functionId: (typeof validFunctions)[number];
  providerId: string;
}

const workspaceFunctionRoutingSchema = new Schema<WorkspaceFunctionRoutingAttributes>(
  {
    workspaceId: { type: Schema.Types.ObjectId, ref: 'Workspace', required: true },
    functionId: { type: String, required: true },
    providerId: { type: String, required: true }
  },
  {
    timestamps: true
  }
);

workspaceFunctionRoutingSchema.index({ workspaceId: 1, functionId: 1 }, { unique: true });

export const WorkspaceFunctionRouting = model<WorkspaceFunctionRoutingAttributes>(
  'WorkspaceFunctionRouting',
  workspaceFunctionRoutingSchema
);
