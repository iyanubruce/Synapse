import { UserAttributes } from '../database/models/user';
import { WorkspaceFunctionRouting } from '../database/models/workspace-function-routing';
import { BadRequestError } from '../errors';
import { Types } from 'mongoose';
import { validFunctions } from '../validations/routing';
import Provider from '../database/models/provider';

import ProviderLink from '../database/models/provider-link';

export const assignFunctionToProvider = async (user: UserAttributes, providerId: string, functionId: string) => {
  const workspaceId = user.workspaceId;
  const provider = await Provider.findOne({ _id: providerId });
  console.log('Provider in assignFunctionToProvider:', provider, providerId);
  if (!provider) {
    throw new BadRequestError('invalidProvider');
  }

  //:TODO
  if (!validFunctions.includes(functionId)) {
    throw new BadRequestError('invalidFunction');
  }

  const providerLink = await ProviderLink.findOne({ workspaceId, providerId });

  if (!providerLink) {
    throw new BadRequestError('providerNotLinkedToWorkspace');
  }
  if (provider.features.indexOf(functionId) === -1) {
    throw new BadRequestError('providerDoesNotSupportFunction');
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

export const getAvailableFunctions = async () => {
  return validFunctions;
};
