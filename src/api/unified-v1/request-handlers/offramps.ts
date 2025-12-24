import { Request, Response, NextFunction } from 'express';
import * as OfframpsController from '../controllers/offramps';
import { errResponse } from '../../../utils/response';

// Offramps
export const listOfframps = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const environment = res.locals.environment;
    const provider = req.query.provider as string;
    const { userId } = req.params;
    const data = await OfframpsController.listOfframps(workspaceId, provider, req.query, environment);
    return errResponse(res, data, 200);
  } catch (error) {
    next(error);
  }
};

export const retrieveOfframp = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const environment = res.locals.environment;
    const provider = req.query.provider as string;
    const { userId, offrampId } = req.params;
    const data = await OfframpsController.retrieveOfframp(workspaceId, provider, offrampId, environment);
    return errResponse(res, data, 200);
  } catch (error) {
    next(error);
  }
};

export const retrieveOfframpRate = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const environment = res.locals.environment;
    const provider = req.query.provider as string;
    const { userId } = req.params;
    const data = await OfframpsController.retrieveOfframpRate(workspaceId, provider, req.body, environment);
    return errResponse(res, data, 200);
  } catch (error) {
    next(error);
  }
};

export const createOfframp = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const environment = res.locals.environment;
    const provider = req.query.provider as string;
    const { userId } = req.params;
    const data = await OfframpsController.createOfframp(workspaceId, provider, userId, req.body, environment);
    return errResponse(res, data, 201);
  } catch (error) {
    next(error);
  }
};

export const acceptOfframpQuote = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const environment = res.locals.environment;
    const provider = req.query.provider as string;
    const { userId, offrampId } = req.params;
    const data = await OfframpsController.acceptOfframpQuote(workspaceId, provider, offrampId, environment);
    return errResponse(res, data, 200);
  } catch (error) {
    next(error);
  }
};
