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
import { updateComplianceProfile } from '../database/repositories/compliance';

const youverify = new Youverify();

export const verifyBusiness = async (
  data: FullComplianceSubmission,
  workspaceId: Types.ObjectId
): Promise<{ verified: boolean; complianceProfile: ComplianceProfileAttributes; apiKey?: string }> => {
  // Check if already exists
  const existing = await findExistingComplianceProfile(workspaceId);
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
  const profile = await findExistingComplianceProfile(workspaceId);
  if (!profile) {
    throw new BadRequestError('No compliance profile exists. Verify your business first.');
  }
  return { status: profile.status };
};

export const getDetails = async (workspaceId: Types.ObjectId) => {
  console.log('Fetching details for workspace:', workspaceId);
  const profile = await findExistingComplianceProfile(workspaceId);
  if (!profile) {
    throw new BadRequestError('No compliance profile exists. Verify your business first.');
  }
  return profile;
};

export const updateDetails = async (
  workspaceId: Types.ObjectId,
  data: Partial<FullComplianceSubmission>
): Promise<ComplianceProfileAttributes> => {
  const profile = await findExistingComplianceProfile(workspaceId);
  if (!profile) {
    throw new BadRequestError('No compliance profile exists. Verify your business first.');
  }

  const updateData: Partial<ComplianceProfileAttributes> = {};

  // Copy all fields except incorporationDocument
  if (data.businessName) updateData.businessName = data.businessName;
  if (data.registrationNumber) updateData.registrationNumber = data.registrationNumber;
  if (data.incorporationCountry) updateData.incorporationCountry = data.incorporationCountry;
  if (data.businessType) updateData.businessType = data.businessType;
  if (data.contactEmail) updateData.contactEmail = data.contactEmail;
  if (data.contactPhone) updateData.contactPhone = data.contactPhone;
  if (data.supportEmail) updateData.supportEmail = data.supportEmail;
  if (data.address) updateData.address = data.address;

  // Handle incorporationDocument separately to ensure uploadedAt is always set
  if (data.incorporationDocument) {
    updateData.incorporationDocument = {
      ...data.incorporationDocument,
      uploadedAt: new Date()
    };
  }

  // If critical business details are being updated, re-verify with Youverify
  const shouldReVerify = data.businessName || data.registrationNumber || data.incorporationCountry;

  if (shouldReVerify && profile.status !== ComplianceStatus.Verified) {
    let verificationResponse: YouVerifyCompanyResponse | null = null;

    try {
      verificationResponse = await youverify.verifyBusiness({
        businessName: data.businessName || profile.businessName,
        registrationNumber: data.registrationNumber || profile.registrationNumber,
        countryCode: data.incorporationCountry || profile.incorporationCountry,
        isConsent: true
      });

      if (verificationResponse?.data) {
        updateData.status = ComplianceStatus.Verified;
        updateData.verifiedAt = new Date();
        logger.info(`Business re-verified for workspace: ${workspaceId}`);
      } else {
        updateData.status = ComplianceStatus.Pending;
        logger.info(`Business verification pending for workspace: ${workspaceId}`);
      }
    } catch (error) {
      logger.warn('Youverify re-verification failed, keeping existing status:', error);
    }
  }

  const updatedProfile = await updateComplianceProfile(workspaceId, updateData);
  if (!updatedProfile) {
    throw new BadRequestError('Failed to update compliance profile');
  }

  return updatedProfile;
};
