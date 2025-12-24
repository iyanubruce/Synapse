import { RequestHandler } from 'express';
import { errResponse } from '../../../utils/response';
import * as userController from '../controllers/user';

export const createUser: RequestHandler = async (req, res, next) => {
  try {
    const { provider, ...userData } = req.body;
    const workspaceId = res.locals.workspaceId;
    const environment = res.locals.environment;
    const user = await userController.createUser(provider, userData, workspaceId, environment);

    return errResponse(res, user, 201);
  } catch (error) {
    next(error);
  }
};

export const createBusiness: RequestHandler = async (req, res, next) => {
  try {
    const { provider, ...businessData } = req.body;
    console.log('provider', provider);

    const workspaceId = res.locals.workspaceId;
    const environment = res.locals.environment;

    const business = await userController.createBusiness(provider, businessData, workspaceId, environment);

    return errResponse(res, business, 201);
  } catch (error) {
    next(error);
  }
};

export const listUsers: RequestHandler = async (req, res, next) => {
  try {
    const { provider, limit, skip, sort } = req.query as any;
    const workspaceId = res.locals.workspaceId;
    const environment = res.locals.environment;

    const users = await userController.listUsers(provider, workspaceId, { limit, skip, sort }, environment);

    return errResponse(res, { users, count: users.length }, 200);
  } catch (error) {
    next(error);
  }
};

export const getUser: RequestHandler = async (req, res, next) => {
  try {
    const { userId } = req.params;
    const provider = req.query.provider as string;
    const workspaceId = res.locals.workspaceId;
    const environment = res.locals.environment;

    const user = await userController.getUser(provider, userId, workspaceId, environment);

    return errResponse(res, user, 200);
  } catch (error) {
    next(error);
  }
};

export const updateUser: RequestHandler = async (req, res, next) => {
  try {
    const { userId } = req.params;
    const { provider, ...updateData } = req.body;
    const workspaceId = res.locals.workspaceId;
    const environment = res.locals.environment;

    const user = await userController.updateUser(provider, workspaceId, userId, updateData, environment);

    return errResponse(res, user, 200);
  } catch (error) {
    next(error);
  }
};
