import { Types } from 'mongoose';
import { Role } from '../constants/user';

export interface UserAttributes {
  _id?: Types.ObjectId;
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  workspaceId: Types.ObjectId;
  role: Role;
  createdAt?: Date;
  updatedAt?: Date;
  lastLogin?: Date;
}

export interface SignUpInput {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  companyName: string;
  companyRegNo: string;
  region: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface PasswordResetRequestInput {
  email: string;
}

export interface PasswordResetInput {
  token: string;
  newPassword: string;
}
