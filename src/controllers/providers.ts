import { getAllProviders } from '../database/repositories/provider';
import User, { UserAttributes } from '../database/models/user';
import { createProviderLink, getAllProviderLinks } from '../database/repositories/provider-link';
import { ProviderLinkStatus } from '../constants/provider-link';
import Provider from '../database/models/provider';
import ProviderLink, { ProviderLinkAttributes } from '../database/models/provider-link';
import { WorkspaceFunctionRouting } from '../database/models/workspace-function-routing';
import { BadRequestError } from '../errors';
import { Types } from 'mongoose';

export const getProviders = () => {
  return getAllProviders();
};

export const connectProvider = async (user: UserAttributes, providerId: string): Promise<ProviderLinkAttributes> => {
  const providerExists = await Provider.findById(providerId);
  console.log('Provider in connectProvider:', providerExists, providerId);
  if (!providerExists) {
    throw new BadRequestError('This Provider does not exist');
  }

  // Fetch existing links for the workspace and provider
  const existingLinks = await getAllProviderLinks({
    workspaceId: user.workspaceId,
    providerId
  });

  // If any link exists (array or single object), return the first one
  if (Array.isArray(existingLinks) && existingLinks.length > 0) {
    return existingLinks[0];
  }
  if (existingLinks && !Array.isArray(existingLinks)) {
    return existingLinks;
  }

  // Otherwise, create a new active link
  const link = await createProviderLink({
    workspaceId: user.workspaceId,
    providerId,
    status: ProviderLinkStatus.Active
  });

  return link;
};

export const getConnectedProviders = async (workspaceId: Types.ObjectId) => {
  const links = await ProviderLink.find({
    workspaceId: workspaceId
  }).lean();

  // Optional: Populate with provider metadata
  const providerIds = links.map((link) => link.providerId);
  const providers = await Provider.find({
    _id: { $in: providerIds }
  }).lean();

  const providerMap = new Map(providers.map((p) => [p._id, p]));

  return links.map((link) => ({
    ...link,
    provider: providerMap.get(link.providerId) || null
  }));
};

export const assignFunctionToProvider = async (user: UserAttributes, providerId: string, functionId: string) => {
  const workspaceId = user.workspaceId;

  //:TODO
  const validFunctions = ['createAccount', 'getBalance', 'listTransactions'];
  if (!validFunctions.includes(functionId)) {
    throw new BadRequestError('invalidFunction');
  }

  const routing = await WorkspaceFunctionRouting.findOneAndUpdate(
    { workspaceId, functionId },
    { providerId },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  return {
    message: 'Function assigned successfully',
    functionId,
    providerId
  };
};

//:TODO

export const getWorkspaceRouting = async (workspaceId: Types.ObjectId) => {
  const routes = await WorkspaceFunctionRouting.find({ workspaceId }).lean();
  const routingMap: Record<string, string> = {};

  routes.forEach((route) => {
    routingMap[route.functionId] = route.providerId;
  });

  return routingMap;
};
