import mongoose, { Schema, Document, Types } from 'mongoose';
import bcrypt from 'bcryptjs';
import { Role } from '../../constants/user';

export interface UserAttributes extends Document {
  _id: Types.ObjectId;
  email: string;
  password: string;
  firstName?: string;
  lastName?: string;
  workspaceId: Types.ObjectId;
  role: Role;
  isAdmin?: boolean;
  stripeCustomerId?: string;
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
    role: { type: String, default: Role.Admin },
    stripeCustomerId: { type: String },
    isAdmin: { type: Boolean, default: false },
    lastLogin: { type: Date }
  },
  {
    timestamps: true
  }
);

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

const User = mongoose.model<UserAttributes>('User', userSchema);
export default User;
