import { Request, Response, NextFunction } from 'express';
import * as UbosController from '../controllers/ubos';
import { errResponse } from '../../../utils/response';

export const listUbo = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const environment = res.locals.environment;
    const provider = req.query.provider as string;
    const { entityId } = req.params;
    const data = await UbosController.listUbo(workspaceId, provider, entityId, environment);
    return errResponse(res, data, 200);
  } catch (error) {
    next(error);
  }
};

export const fetchUbo = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const environment = res.locals.environment;
    const provider = req.query.provider as string;
    const { uboId } = req.params;
    const data = await UbosController.fetchUbo(workspaceId, provider, uboId, environment);
    return errResponse(res, data, 200);
  } catch (error) {
    next(error);
  }
};

export const createUbo = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const environment = res.locals.environment;
    const { provider, ...uboData } = req.body;
    const { entityId } = req.params;
    const data = await UbosController.createUbo(workspaceId, provider, entityId, uboData, environment);
    return errResponse(res, data, 201);
  } catch (error) {
    next(error);
  }
};

export const updateUbo = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const environment = res.locals.environment;
    const { provider, ...updateData } = req.body;
    const { uboId } = req.params;
    const data = await UbosController.updateUbo(workspaceId, provider, uboId, updateData, environment);
    return errResponse(res, data, 200);
  } catch (error) {
    next(error);
  }
};

export const deleteUbo = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const environment = res.locals.environment;
    const provider = req.query.provider as string;
    const { uboId } = req.params;
    await UbosController.deleteUbo(workspaceId, provider, uboId, environment);
    return errResponse(res, { message: 'UBO deleted successfully' }, 200);
  } catch (error) {
    next(error);
  }
};
