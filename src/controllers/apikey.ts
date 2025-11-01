import { Types } from 'mongoose';
import { encrypt, decrypt } from '../helpers/crypto';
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
  //TODO::
  const compliance = await findExistingComplianceProfile({ workspaceId });
  const prefix = 'levi_sk';
  const randomPart = crypto.randomBytes(24).toString('base64url'); // 32 chars
  const plaintextKey = `${prefix}_${randomPart}`;
  const hashedKey = await encrypt(plaintextKey, config.crypto.credential_encryption_secret);
  if (data.type === ApiKeyType.production && !compliance) {
    throw new BadRequestError('Complete Kyb to create production api keys');
  }
  if (data.type === ApiKeyType.production && compliance?.status === complianceStatus.Pending) {
    throw new BadRequestError('KYB is pending. Please wait until it is verified before creating production keys');
  }
  const apiKeyDoc = await createApiKeyRepo({
    workspace: workspaceId,
    name: data.name || 'Levi API Key',
    hashedKey,
    permissions: data.permissions || ['admin'],
    type: data.type,
    isActive: true
  });

  return { plaintextKey };
};

export const getApiKeys = async (workspaceId: Types.ObjectId) => {
  return getApiKeysRepo(workspaceId);
};

export const deleteApiKey = async (workspaceId: Types.ObjectId, keyId: Types.ObjectId) => {
  return deleteApiKeyRepo(workspaceId, keyId);
};

// Example of using hashedKey for lookup/verification
export const verifyApiKey = async (incomingKey: string, workspaceId: Types.ObjectId) => {
  const hashedIncoming = crypto.createHash('sha256').update(incomingKey).digest('hex');
  const apiKeys = await getApiKeysRepo(workspaceId);
  const matchingKey = apiKeys.find((key) => key.hashedKey === hashedIncoming && key.isActive);
  return matchingKey || null; // Return the key if found, null otherwise
};

export const decryptApiKey = async (incomingKey: string, workspaceId: Types.ObjectId) => {
  const apiKeys = await getApiKeysRepo(workspaceId);
  const matchingKey = apiKeys.find((key) => key.hashedKey === incomingKey && key.isActive);
  if (matchingKey) {
    const decryptedKey = await decrypt(matchingKey.hashedKey, config.crypto.credential_encryption_secret);
    return decryptedKey;
  } else {
    throw new BadRequestError('Invalid API Key');
  }
};
