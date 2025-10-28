import { getAllProviderLinks } from '../database/repositories/provider-link';
import { UserAttributes } from '../database/models/user';

export const overview = async (User: UserAttributes) => {
  const providerLinks = await getAllProviderLinks({ workspaceId: User.workspaceId });

  return { providerLinks };
};
