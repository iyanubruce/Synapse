import { RequestHandler } from 'express';
import * as routingController from '../../controllers/routing';
import * as utilities from '../../helpers/utilities';

export const assignFunctionToProvider: RequestHandler = async (req, res, next) => {
  try {
    const response = await routingController.assignFunctionToProvider(
      res.locals.user,
      req.params.providerId,
      req.body.functionId
    );

    res.status(200).json(utilities.itemResponse(response, 200, 'function assigned successfully'));
  } catch (error) {
    next(error);
  }
};

export const getWorkspaceRouting: RequestHandler = async (req, res, next) => {
  try {
    const response = await routingController.getWorkspaceRouting(res.locals.user.workspaceId);

    res.status(200).json(utilities.itemResponse(response, 200, 'function retrieved successfully'));
  } catch (error) {
    next(error);
  }
};

export const getAvailableFunctions: RequestHandler = async (req, res, next) => {
  try {
    const response = await routingController.getAvailableFunctions();

    res.status(200).json(utilities.itemResponse(response, 200, 'available functions retrieved successfully'));
  } catch (error) {
    next(error);
  }
};
