import { HifiBridgeAdapter } from '../../../helpers/adapters/HifiBridgeAdapter';
import { GraphAdapter } from '../../../helpers/adapters/GraphAdapter';
import { BrailsAdapter } from '../../../helpers/adapters/BrailsAdapter';
import { IProviderAdapter } from '../../../helpers/adapters/IProviderAdapter';
import { BadRequestError } from '../../../errors';
import * as UnifiedTypes from '../../../interfaces/unified';

// Helper function to get provider adapter
const getProviderAdapter = (provider: string): IProviderAdapter => {
  switch (provider) {
    case 'hifi-bridge':
      return new HifiBridgeAdapter();
    case 'graph':
      return new GraphAdapter();
    case 'brail':
      return new BrailsAdapter();
    default:
      throw new BadRequestError('Invalid provider');
  }
};

export async function createUser(
  provider: string,
  userData: UnifiedTypes.CreateUserInput,
  workspaceId: string
): Promise<UnifiedTypes.CreateUserResponse | UnifiedTypes.CreateBusinessResponse> {
  const adapter = getProviderAdapter(provider);
  return await adapter.createUser(userData, workspaceId);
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
