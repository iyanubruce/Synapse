import { RequestHandler } from 'express';
import * as utilities from '../../../helpers/utilities';
import * as kybController from '../../../controllers/admin/kyb';

export const verifyBusiness: RequestHandler = async (req, res, next) => {
  try {
    const verificationResult = await kybController.verifyBusiness(
      { workspaceId: req.params.workspaceId.toString() },
      res.locals.user.workspaceId
    );
    res.send(utilities.itemResponse(verificationResult, 200, 'Business verified successfully'));
  } catch (error) {
    next(error);
  }
};

export const getKybComplianceDetails: RequestHandler = async (req, res, next) => {
  try {
    const complianceDetails = await kybController.getKybComplianceDetails(req.params.workspaceId.toString());
    res.send(utilities.itemResponse(complianceDetails, 200, 'KYB compliance details fetched successfully'));
  } catch (error) {
    next(error);
  }
};
