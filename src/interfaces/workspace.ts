import { Types } from 'mongoose';

export interface WorkspaceAttributes {
  _id?: Types.ObjectId;
  name: string;
  companyRegNo: string;
  region: string;
}
