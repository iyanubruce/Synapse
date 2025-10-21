import { RequestHandler } from 'express';

import * as utilities from '../../helpers/utilities';
import * as complianceController from '../../controllers/compliance';

export const verifyBusiness: RequestHandler = async (req, res, next) => {
  try {
    const verificationResult = await complianceController.verifyBusiness(req.body, res.locals.workspaceId);
    res.send(utilities.itemResponse(verificationResult, 200, 'Business verification successful'));
  } catch (error) {
    next(error);
  }
};

export const getKybStatus: RequestHandler = async (req, res, next) => {
  try {
    const status = await complianceController.getKybStatus(res.locals.user.id);
    res.send(utilities.itemResponse(status, 200, 'Kyb status retrieved successfully'));
  } catch (error) {
    next(error);
  }
};

// export const updateDetails: RequestHandler = async (req, res, next) => {
//   try {
//   } catch (error) {
//     next(error);
//   }
// };

export const getDetails: RequestHandler = async (req, res, next) => {
  try {
    const complianceDetails = await complianceController.getDetails;
    res.send(utilities.itemResponse(complianceDetails, 200, 'Compliance details retrieved successfully'));
  } catch (error) {
    next(error);
  }
};
