import mongoose, { Schema, Document, Types } from 'mongoose';

export interface WorkspaceAttributes extends Document {
  _id: Types.ObjectId;
  name: string;
  companyRegNo: string;
  region: string;
  createdAt?: Date;
  updatedAt?: Date;
}

const workspaceSchema = new Schema<WorkspaceAttributes>(
  {
    name: { type: String, required: true },
    companyRegNo: { type: String, required: true },
    region: { type: String, required: true }
  },
  { timestamps: true }
);

const Workspace = mongoose.model<WorkspaceAttributes>('Workspace', workspaceSchema);

export default Workspace;
