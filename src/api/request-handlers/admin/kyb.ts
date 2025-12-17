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
