import { Types } from 'mongoose';
import { ApiKeyType } from '../constants/api-key';
export interface ApiKeyAttributesInterface {
  workspaceId: Types.ObjectId;
  name: string;
  hashedKey: string;
  permissions: string[];
  isActive?: boolean;
  type: ApiKeyType;
}

export interface CreateApiKeyInput {
  name?: string;
  permissions?: string[];
}
