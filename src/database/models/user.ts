import mongoose, { Schema, Document, Types } from 'mongoose';
import { Role } from '../../constants/user';

export interface UserAttributes extends Document {
  _id: Types.ObjectId;
  email: string;
  password: string;
  firstName?: string;
  lastName?: string;
  workspaceId: Types.ObjectId;
  role: Role;
  createdAt?: Date;
  updatedAt?: Date;
  lastLogin?: Date;
}

const userSchema = new Schema<UserAttributes>(
  {
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    firstName: String,
    lastName: String,
    workspaceId: { type: Schema.Types.ObjectId, ref: 'Workspace', required: true },
    role: { type: String, default: Role.Admin }
  },
  {
    timestamps: true
  }
);

const User = mongoose.model<UserAttributes>('User', userSchema);

export default User;
