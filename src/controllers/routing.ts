import { UserAttributes } from '../database/models/user';
import { WorkspaceFunctionRouting } from '../database/models/workspace-function-routing';
import { BadRequestError } from '../errors';
import { Types } from 'mongoose';
import { validFunctions } from '../validations/routing';
export const assignFunctionToProvider = async (user: UserAttributes, providerId: string, functionId: string) => {
  const workspaceId = user.workspaceId;

  //:TODO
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

export const getAvailableFunctions = async () => {
  return validFunctions;
};
