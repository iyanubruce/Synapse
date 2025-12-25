import { RequestHandler } from 'express';
import * as workspaceController from '../../controllers/workspace';
import * as utilities from '../../helpers/utilities';

export const overview: RequestHandler = async (req, res, next) => {
  try {
    const overviewData = await workspaceController.overview(res.locals.user.workspaceId);
    res.send(utilities.itemResponse(overviewData, 200, 'Workspace overview fetched successfully'));
  } catch (error) {
    next(error);
  }
};

export const handleWebhookSubmission: RequestHandler = async (req, res, next) => {
  try {
    await workspaceController.handleWebhookSubmission(res.locals.user.workspaceId, req.body);
    res.send(utilities.itemResponse(null, 200, 'Webhook submission processed successfully'));
  } catch (error) {
    next(error);
  }
};
