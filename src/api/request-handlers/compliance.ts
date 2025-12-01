import { RequestHandler } from 'express';

import * as utilities from '../../helpers/utilities';
import * as complianceController from '../../controllers/compliance';

export const verifyBusiness: RequestHandler = async (req, res, next) => {
  try {
    console.log(res.locals.user.workspaceId);
    const verificationResult = await complianceController.verifyBusiness(req.body, res.locals.user.workspaceId);
    res.send(
      utilities.itemResponse(
        verificationResult,
        200,
        verificationResult.verified ? 'Business verification successful' : 'Business verification initiated'
      )
    );
  } catch (error) {
    next(error);
  }
};

export const getKybStatus: RequestHandler = async (req, res, next) => {
  try {
    const status = await complianceController.getKybStatus(res.locals.user.workspaceId);
    res.send(utilities.itemResponse(status, 200, 'Kyb status retrieved successfully'));
  } catch (error) {
    next(error);
  }
};

export const getDetails: RequestHandler = async (req, res, next) => {
  try {
    const complianceDetails = await complianceController.getDetails(res.locals.user.workspaceId);
    res.send(utilities.itemResponse(complianceDetails, 200, 'Compliance details retrieved successfully'));
  } catch (error) {
    next(error);
  }
};

export const updateDetails: RequestHandler = async (req, res, next) => {
  try {
    console.log(res.locals.user);
    const updatedProfile = await complianceController.updateDetails(res.locals.user.workspaceId, req.body);
    res.send(utilities.itemResponse(updatedProfile, 200, 'Compliance details updated successfully'));
  } catch (error) {
    next(error);
  }
};
