import { Types } from 'mongoose';
import { encrypt } from '../helpers/crypto';
import crypto from 'crypto';
import {
  createApiKey as createApiKeyRepo,
  getApiKeysByWorkspace as getApiKeysRepo,
  deleteApiKey as deleteApiKeyRepo
} from '../database/repositories/apikey';
import { ApiKeyType } from '../constants/api-key';
import { findExistingComplianceProfile } from '../database/repositories/compliance';
import { BadRequestError } from '../errors';
import { status as complianceStatus } from '../constants/compliance-profile';
import config from '../config/env';
export const createApiKey = async (workspaceId: Types.ObjectId, data: any) => {
  const compliance = await findExistingComplianceProfile(workspaceId);
  const prefix = 'levi_sk';
  const randomPart = crypto.randomBytes(24).toString('base64url'); // 32 chars
  const plaintextKey = `${prefix}_${randomPart}`;
  const hashedKey = encrypt(plaintextKey, config.crypto.credential_encryption_secret);
  if (data.type === ApiKeyType.production && !compliance) {
    throw new BadRequestError('Complete Kyb to create production api keys');
  }
  if (data.type === ApiKeyType.production && compliance?.status === complianceStatus.Pending) {
    throw new BadRequestError('KYB is pending. Please wait until it is verified before creating production keys');
  }
  const apiKeyDoc = await createApiKeyRepo({
    workspaceId: workspaceId,
    name: data.name || 'Levi API Key',
    hashedKey,
    permissions: data.permissions || ['admin'],
    type: data.type,
    isActive: true
  });
  if (!apiKeyDoc) {
    throw new Error('Failed to create API key');
  }
  return { plaintextKey };
};

export const getApiKeys = async (workspaceId: Types.ObjectId) => {
  return getApiKeysRepo(workspaceId);
};

export const deleteApiKey = async (workspaceId: Types.ObjectId, keyId: Types.ObjectId) => {
  return deleteApiKeyRepo(workspaceId, keyId);
};

// Example of using hashedKey for lookup/verification
