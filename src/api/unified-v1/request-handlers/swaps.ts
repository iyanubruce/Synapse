import { Request, Response, NextFunction } from 'express';
import * as SwapsController from '../controllers/swaps';
import { errResponse } from '../../../utils/response';

// Bridging Requests
export const listBridgingRequests = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const environment = res.locals.environment;
    const provider = req.query.provider as string;
    const { userId } = req.params;
    const data = await SwapsController.listBridgingRequests(workspaceId, provider, req.query, environment);
    return errResponse(res, data, 200);
  } catch (error) {
    next(error);
  }
};

export const retrieveBridgingRequest = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const environment = res.locals.environment;
    const provider = req.query.provider as string;
    const { userId, bridgingRequestId } = req.params;
    const data = await SwapsController.retrieveBridgingRequest(workspaceId, provider, bridgingRequestId, environment);
    return errResponse(res, data, 200);
  } catch (error) {
    next(error);
  }
};

export const createBridgingRequest = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const environment = res.locals.environment;
    const provider = req.query.provider as string;
    const data = await SwapsController.createBridgingRequest(workspaceId, provider, req.body, environment);
    return errResponse(res, data, 201);
  } catch (error) {
    next(error);
  }
};

export const acceptBridgingRequest = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const environment = res.locals.environment;
    const provider = req.query.provider as string;
    const { userId, bridgingRequestId } = req.params;
    const data = await SwapsController.acceptBridgingRequest(workspaceId, provider, bridgingRequestId, environment);
    return errResponse(res, data, 200);
  } catch (error) {
    next(error);
  }
};

// Swaps
export const listSwaps = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const environment = res.locals.environment;
    const provider = req.query.provider as string;
    const { userId } = req.params;
    const data = await SwapsController.listSwaps(workspaceId, provider, req.query, environment);
    return errResponse(res, data, 200);
  } catch (error) {
    next(error);
  }
};

export const retrieveSwap = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const environment = res.locals.environment;
    const provider = req.query.provider as string;
    const { userId, swapId } = req.params;
    const data = await SwapsController.retrieveSwap(workspaceId, provider, swapId, environment);
    return errResponse(res, data, 200);
  } catch (error) {
    next(error);
  }
};

export const createSwap = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const environment = res.locals.environment;
    const provider = req.query.provider as string;
    const { userId } = req.params;
    const data = await SwapsController.createSwap(workspaceId, provider, req.body, environment);
    return errResponse(res, data, 201);
  } catch (error) {
    next(error);
  }
};

export const acceptSwap = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const environment = res.locals.environment;
    const provider = req.query.provider as string;
    const { userId, swapId } = req.params;
    const data = await SwapsController.acceptSwap(workspaceId, provider, swapId, environment);
    return errResponse(res, data, 200);
  } catch (error) {
    next(error);
  }
};

export const initializeSwap = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const environment = res.locals.environment;
    const provider = req.query.provider as string;
    const data = await SwapsController.initializeSwap(workspaceId, provider, req.body, environment);
    return errResponse(res, data, 201);
  } catch (error) {
    next(error);
  }
};

export const finalizeSwap = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const environment = res.locals.environment;
    const provider = req.query.provider as string;
    const data = await SwapsController.finalizeSwap(workspaceId, provider, req.body, environment);
    return errResponse(res, data, 200);
  } catch (error) {
    next(error);
  }
};
