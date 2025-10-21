import Youverify from '../integrations/youverify/requests';
import { createComplianceProfile, findExistingComplianceProfile } from '../database/repositories/compliance';
import { YouVerifyCompanyResponse } from '../integrations/youverify/interfaces';
import * as utilities from '../helpers/utilities';
import { status } from '../constants/compliance-profile';
import { Types } from 'mongoose';
import { BadRequestError } from '../errors';
import { ComplianceProfileAttributes } from '../database/models/compliance-profile';

const youverify = new Youverify();

export const verifyBusiness = async (
  data: {
    businessName: string;
    registrationNumber: string;
    country: string;
    taxId?: string;
  },
  workspaceId: Types.ObjectId
): Promise<{ verified: boolean; complianceProfile: ComplianceProfileAttributes }> => {
  const complianceProfileExists = await findExistingComplianceProfile({
    workspaceId
  });

  if (complianceProfileExists) {
    return {
      verified: true,
      complianceProfile: complianceProfileExists
    };
  }

  const verificationResponse: YouVerifyCompanyResponse = await youverify.verifyBusiness({
    businessName: data.businessName,
    registrationNumber: data.registrationNumber,
    countryCode: data.country,
    isConsent: true
  });
  const complianceProfileData = utilities.mapYouVerifyToComplianceProfile(verificationResponse, workspaceId);

  const complianceProfile = await createComplianceProfile(complianceProfileData);

  return { verified: complianceProfile.status === status.Verified, complianceProfile };
};

export const getKybStatus = async (
  workspaceId: Types.ObjectId
): Promise<{
  status: status;
}> => {
  const complianceProfileExists = await findExistingComplianceProfile({
    workspaceId
  });

  if (!complianceProfileExists) {
    throw new BadRequestError('No compliance Profile exists Verify your business');
  }

  return {
    status: complianceProfileExists.status
  };
};

export const getDetails = async (workspaceId: Types.ObjectId): Promise<ComplianceProfileAttributes> => {
  const complianceProfileExists = await findExistingComplianceProfile({
    workspaceId
  });

  if (!complianceProfileExists) {
    throw new BadRequestError('No compliance Profile exists Verify your business');
  }

  return complianceProfileExists;
};
