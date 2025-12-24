import { Request, Response, NextFunction } from 'express';
import * as OnrampController from '../controllers/onramp';
import { errResponse } from '../../../utils/response';

// Onramp
// export const listOnramp = async (req: Request, res: Response, next: NextFunction) => {
//   try {
//     const workspaceId = res.locals.workspaceId;
//     const provider = req.query.provider as string;
//     const { userId } = req.params;
//     const data = await OnrampController.listOnramp(workspaceId, provider, req.query);
//     return errResponse(res, data, 200);
//   } catch (error) {
//     next(error);
//   }
// };

// export const retrieveOfframp = async (req: Request, res: Response, next: NextFunction) => {
//   try {
//     const workspaceId = res.locals.workspaceId;
//     const provider = req.query.provider as string;
//     const { userId, offrampId } = req.params;
//     const data = await OnrampController.retrieveOfframp(workspaceId, provider, offrampId);
//     return errResponse(res, data, 200);
//   } catch (error) {
//     next(error);
//   }
// };

// export const retrieveOfframpRate = async (req: Request, res: Response, next: NextFunction) => {
//   try {
//     const workspaceId = res.locals.workspaceId;
//     const provider = req.query.provider as string;
//     const { userId } = req.params;
//     const data = await OnrampController.retrieveOfframpRate(workspaceId, provider, req.body);
//     return errResponse(res, data, 200);
//   } catch (error) {
//     next(error);
//   }
// };

export const createOfframp = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const environment = res.locals.environment;
    const provider = req.query.provider as string;
    const data = await OnrampController.createOnramp(workspaceId, provider, req.body, environment);
    return errResponse(res, data, 201);
  } catch (error) {
    next(error);
  }
};

// export const acceptOfframpQuote = async (req: Request, res: Response, next: NextFunction) => {
//   try {
//     const workspaceId = res.locals.workspaceId;
//     const provider = req.query.provider as string;
//     const { userId, offrampId } = req.params;
//     const data = await OnrampController.acceptOfframpQuote(workspaceId, provider, offrampId);
//     return errResponse(res, data, 200);
//   } catch (error) {
//     next(error);
//   }
// };
