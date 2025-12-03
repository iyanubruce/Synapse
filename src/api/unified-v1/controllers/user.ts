import { Types } from 'joi';
import { getProviderAdapter } from '../../../helpers/adapters/providerAdapter';
import * as UnifiedTypes from '../../../interfaces/unified';
import { Types as MongooseTypes } from 'mongoose';
export async function createUser(
  provider: string,
  userData: UnifiedTypes.CreateIndividualUserInput,
  workspaceId: string
): Promise<UnifiedTypes.CreateUserResponse | UnifiedTypes.CreateBusinessResponse> {
  const adapter = getProviderAdapter(provider);
  return await adapter.createUser(userData, workspaceId);
}

export async function createBusiness(
  provider: string,
  businessData: UnifiedTypes.CreateBusinessUserInput,
  workspaceId: string
): Promise<UnifiedTypes.CreateBusinessResponse | UnifiedTypes.CreateUserResponse> {
  console.log('SERVICE WORKSPACE ID:', workspaceId);
  const adapter = getProviderAdapter(provider);
  return await adapter.createBusiness(businessData, workspaceId);
}

export async function listUsers(
  provider: string,
  workspaceId: string,
  filters?: { limit?: number; skip?: number; sort?: any }
): Promise<UnifiedTypes.UnifiedUser[]> {
  const adapter = getProviderAdapter(provider);
  return await adapter.listUsers(workspaceId, filters);
}

export async function getUser(provider: string, userId: string, workspaceId: string): Promise<UnifiedTypes.UnifiedUser> {
  const adapter = getProviderAdapter(provider);
  return await adapter.getUser(userId, workspaceId);
}

export async function updateUser(
  provider: string,
  workspaceId: string,
  userId: string,
  updateData: Partial<UnifiedTypes.UnifiedUser>
): Promise<UnifiedTypes.UnifiedUser> {
  const adapter = getProviderAdapter(provider);
  return await adapter.updateUser(workspaceId, userId, updateData);
}
