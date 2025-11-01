import { RequestHandler } from 'express';
import * as providerController from '../../controllers/providers';
import * as utilities from '../../helpers/utilities';

export const getProviders: RequestHandler = async (req, res, next) => {
  try {
    const providers = await providerController.getProviders();
    res.status(200).json(utilities.itemResponse(providers, 200, 'Providers retrieved successfully'));
  } catch (error) {
    next(error);
  }
};

export const connectProvider: RequestHandler = async (req, res, next) => {
  try {
    const connectionInfo = await providerController.connectProvider(res.locals.user, req.params.providerId);
    res.status(200).json(utilities.itemResponse(connectionInfo, 200, 'Provider connected successfully'));
  } catch (error) {
    next(error);
  }
};

// export const disconnectProvider: RequestHandler = async (req, res, next) => {
//   try {
//     await providerController.disconnectProvider(res.locals.user, new ObjectId(req.params.providerId));
//     res.status(200).json(utilities.itemResponse(null, 200, 'Provider disconnected successfully'));
//   } catch (error) {
//     next(error);
//   }
// };

export const assignFunctionToProvider: RequestHandler = async (req, res, next) => {
  try {
    const response = await providerController.assignFunctionToProvider(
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
    const response = await providerController.getWorkspaceRouting(res.locals.user.workspaceId);

    res.status(200).json(utilities.itemResponse(response, 200, 'function assigned successfully'));
  } catch (error) {
    next(error);
  }
};

export const getConnectedProviders: RequestHandler = async (req, res, next) => {
  try {
    const connectedProviders = await providerController.getConnectedProviders(res.locals.user.workspaceId);
    res.status(200).json(utilities.itemResponse(connectedProviders, 200, 'Connected providers retrieved successfully'));
  } catch (error) {
    next(error);
  }
};
