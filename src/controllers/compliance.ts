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
): Promise<{ verified: boolean; complianceProfile: ComplianceProfileAttributes; apiKey?: string }> => {
  // Check if already exists
  const existing = await findExistingComplianceProfile({ workspaceId });
  if (existing) {
    return {
      verified: existing.status === 'verified',
      complianceProfile: existing
    };
  }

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

  const complianceProfileData: Partial<ComplianceProfileAttributes> = {
    workspaceId,
    ...data,
    status: verificationStatus,
    verifiedAt: verificationStatus === ComplianceStatus.Verified ? new Date() : undefined,
    incorporationDocument: data.incorporationDocument
      ? {
          ...data.incorporationDocument,
          uploadedAt: new Date()
        }
      : undefined
  };

  let plaintextApiKey: string | undefined;

  if (verificationResponse) {
    try {
      const prefix = 'levi_sk';
      const randomPart = crypto.randomBytes(24).toString('base64url');
      plaintextApiKey = `${prefix}_${randomPart}`;
      const hashedKey = crypto.createHash('sha256').update(plaintextApiKey).digest('hex');

      await createApiKey({
        workspace: workspaceId,
        name: 'Levi API Key',
        hashedKey,
        permissions: ['admin'],
        isActive: true,
        type: ApiKeyType.production
      });

      logger.info(`API key created for workspace: ${workspaceId}`);
    } catch (error) {
      logger.error('Failed to create API key:', error);
      // Continue without API key - don't fail the entire verification
    }
  }

  const complianceProfile = await createComplianceProfile(complianceProfileData);

  return {
    verified: complianceProfile.status === 'verified',
    complianceProfile,
    ...(plaintextApiKey && { apiKey: plaintextApiKey })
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
