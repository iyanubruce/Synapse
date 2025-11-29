import ComplianceProfile, { ComplianceProfileAttributes } from '../models/compliance-profile';
import { ClientSession, Types } from 'mongoose';

export const createComplianceProfile = async (
  data: Partial<ComplianceProfileAttributes>,
  session?: ClientSession
): Promise<ComplianceProfileAttributes> => {
  const complianceProfile = new ComplianceProfile(data);
  return session ? await complianceProfile.save({ session }) : await complianceProfile.save();
};

export const findExistingComplianceProfile = async (
  data: {
    workspaceId: Types.ObjectId;
  },
  session?: ClientSession
): Promise<ComplianceProfileAttributes | null> => {
  return ComplianceProfile.findOne(
    {
      workspaceId: data.workspaceId
    },
    session ? { session } : {}
  ).lean();
};

export const updateComplianceProfile = async (
  workspaceId: Types.ObjectId,
  data: Partial<ComplianceProfileAttributes>,
  session?: ClientSession
): Promise<ComplianceProfileAttributes | null> => {
  return ComplianceProfile.findOneAndUpdate({ workspaceId }, { $set: data }, { new: true, ...(session && { session }) }).lean();
};
