import ApiKey, { ApiKeyAttributes } from '../models/apiKey';
import { ApiKeyAttributesInterface } from '../../interfaces/apiKey';
import { Types } from 'mongoose';

export const createApiKey = async (data: Partial<ApiKeyAttributesInterface>): Promise<ApiKeyAttributes> => {
  const apiKey = new ApiKey(data);
  await apiKey.save();
  return apiKey;
};

export const getApiKeyById = async (id: Types.ObjectId): Promise<ApiKeyAttributes | null> => {
  return ApiKey.findById(id).populate('workspace');
};
export const getApiKeysByWorkspace = async (workspaceId: Types.ObjectId): Promise<ApiKeyAttributes[]> => {
  return ApiKey.find({ workspace: workspaceId }).populate('workspace');
};
export const updateApiKey = async (id: Types.ObjectId, data: Partial<ApiKeyAttributes>): Promise<ApiKeyAttributes | null> => {
  return ApiKey.findByIdAndUpdate(id, data, { new: true });
};

export const deleteApiKey = async (workspaceId: Types.ObjectId, id: Types.ObjectId): Promise<ApiKeyAttributes | null> => {
  return ApiKey.findOneAndDelete({ _id: id, workspace: workspaceId });
};
