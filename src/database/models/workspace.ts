import mongoose, { Schema, Document, Types } from 'mongoose';

export interface WorkspaceAttributes extends Document {
  _id: Types.ObjectId;
  name: string;
  companyRegNo: string;
  region: string;
}

const workspaceSchema = new Schema<WorkspaceAttributes>(
  {
    name: { type: String, required: true },
    companyRegNo: { type: String, required: true },
    region: { type: String, required: true }
  },
  { timestamps: true }
);
