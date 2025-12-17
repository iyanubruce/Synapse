import { RequestHandler } from 'express';
import * as workspacesController from '../../../controllers/admin/workspaces';

export const getAllWorkspaces: RequestHandler = async (req, res, next) => {
  try {
    const workspaces = await workspacesController.getAllWorkspaces(req.query); // Replace with actual data fetching logic
    res.status(200).json({ data: workspaces, message: 'Workspaces fetched successfully' });
  } catch (error) {
    next(error);
  }
};
