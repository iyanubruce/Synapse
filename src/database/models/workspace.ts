import mongoose, { Schema, Document, Types } from 'mongoose';
import { ComplianceProfileAttributes } from './compliance-profile';

export interface WorkspaceAttributes extends Document {
  _id: Types.ObjectId;
  name: string;
  companyRegNo: string;
  region: string;
  createdAt?: Date;
  updatedAt?: Date;
  complianceProfile?: any;
}

const workspaceSchema = new Schema<WorkspaceAttributes>(
  {
    name: { type: String, required: true },
    companyRegNo: { type: String, required: true },
    region: { type: String, required: true }
    // NOTE: The 'complianceProfile' field is removed from the *actual* schema definition
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

// Define the VIRTUAL field
workspaceSchema.virtual('complianceProfile', {
  ref: 'ComplianceProfile', // Model name
  localField: '_id', // Match the Workspace's ID
  foreignField: 'workspaceId', // To the ComplianceProfile's workspaceId field
  justOne: true // One-to-one relationship
});

const Workspace = mongoose.model<WorkspaceAttributes>('Workspace', workspaceSchema);
export default Workspace;
