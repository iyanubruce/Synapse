// services/complianceService.ts
import Youverify from '../integrations/youverify/requests';
import { createComplianceProfile, findExistingComplianceProfile } from '../database/repositories/compliance';
import { YouVerifyCompanyResponse } from '../integrations/youverify/interfaces';
import { Types } from 'mongoose';
import { FullComplianceSubmission } from '../interfaces/compliance';
import { BadRequestError } from '../errors';
import crypto from 'crypto';
import { createApiKey } from '../database/repositories/apikey';
import { ComplianceProfileAttributes } from '../database/models/compliance-profile';
import { ApiKeyType } from '../constants/api-key';
import logger from '../utils/logger';
import { status as ComplianceStatus } from '../constants/compliance-profile';
const youverify = new Youverify();

export const verifyBusiness = async (
  data: FullComplianceSubmission,
  workspaceId: Types.ObjectId
): Promise<{ verified: boolean; complianceProfile: ComplianceProfileAttributes }> => {
  // Check if already exists
  const existing = await findExistingComplianceProfile({ workspaceId });
  if (existing) {
    return {
      verified: existing.status === 'verified',
      complianceProfile: existing
    };
  }

  // Call Youverify for automated verification
  let verificationResponse: YouVerifyCompanyResponse | null = null;
  let verificationStatus = ComplianceStatus.Pending;

  try {
    verificationResponse = await youverify.verifyBusiness({
      businessName: data.businessName,
      registrationNumber: data.registrationNumber,
      countryCode: data.incorporationCountry,
      isConsent: true
    });

    if (verificationResponse?.data) {
      verificationStatus = ComplianceStatus.Verified;
    }
  } catch (error) {
    logger.warn('Youverify verification failed, defaulting to pending:', error);
  }
  // Build full compliance profile
  const complianceProfileData: Partial<ComplianceProfileAttributes> = {
    workspaceId,
    ...data,
    status: verificationStatus,
    verifiedAt: verificationStatus === 'verified' ? new Date() : undefined,
    incorporationDocument: data.incorporationDocument
      ? {
          ...data.incorporationDocument,
          uploadedAt: new Date()
        }
      : undefined
  };

  // If Youverify succeeded, enrich with their data (optional)
  if (verificationResponse) {
    const prefix = 'levi_sk';
    const randomPart = crypto.randomBytes(24).toString('base64url');
    const plaintextKey = `${prefix}_${randomPart}`;
    const hashedKey = crypto.createHash('sha256').update(plaintextKey).digest('hex');

    await createApiKey({
      workspace: workspaceId,
      name: 'Levi API Key',
      hashedKey,
      permissions: ['admin'],
      isActive: true,
      type: ApiKeyType.sandbox
    });

    // TODO: Return plaintextKey to caller securely once (do not log)
  }
  const complianceProfile = await createComplianceProfile(complianceProfileData);

  return {
    verified: complianceProfile.status === 'verified',
    complianceProfile
  };
};

export const getKybStatus = async (workspaceId: Types.ObjectId) => {
  const profile = await findExistingComplianceProfile({ workspaceId });
  if (!profile) {
    throw new BadRequestError('No compliance profile exists. Verify your business first.');
  }
  return { status: profile.status };
};

export const getDetails = async (workspaceId: Types.ObjectId) => {
  const profile = await findExistingComplianceProfile({ workspaceId });
  if (!profile) {
    throw new BadRequestError('No compliance profile exists. Verify your business first.');
  }
  return profile;
};
