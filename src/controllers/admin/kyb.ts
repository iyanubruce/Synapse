// import {}
import { UserAttributes } from '../../database/models/user';
import { ObjectId } from 'mongodb';
import { updateComplianceProfile, findExistingComplianceProfile } from '../../database/repositories/compliance';
import { status } from '../../constants/compliance-profile';
import logger from '../../utils/logger';
import { BadRequestError } from '../../errors';
import { findUserByWorkspaceId } from '../../database/repositories/user';
import { Types } from 'mongoose';

export const verifyBusiness = async (data: { workspaceId: string }, admin: UserAttributes) => {
  const existingProfile = await findExistingComplianceProfile(new ObjectId(data.workspaceId));
  console.log('existingProfile', existingProfile);
  if (!existingProfile) {
    throw new BadRequestError('Compliance profile not found for the specified workspace');
  }
  if (existingProfile.status === status.Verified) {
    throw new BadRequestError('Business is already verified');
  }
  const updatedProfile = await updateComplianceProfile(new ObjectId(data.workspaceId), { status: status.Verified });
  if (!updatedProfile) {
    throw new BadRequestError('Failed to update compliance profile');
  }
  logger.info(`Admin user ${admin._id} set workspace ${data.workspaceId} as verified.`);
  const user = await findUserByWorkspaceId(new ObjectId(existingProfile.workspaceId));
  if (!user) {
    throw new BadRequestError('User not found for the specified workspace');
  }

  return updatedProfile;
};

export const getKybComplianceDetails = async (workspaceId: string) => {
  const existingProfile = await findExistingComplianceProfile(new Types.ObjectId(workspaceId));
  if (!existingProfile) {
    throw new BadRequestError('Compliance profile not found for the specified workspace');
  }
  return existingProfile;
};
