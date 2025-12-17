import { RequestHandler } from 'express';
import * as authController from '../../../controllers/admin/auth';
import * as utilities from '../../../helpers/utilities';

export const login: RequestHandler = async (req, res, next) => {
  try {
    const { user, token } = await authController.login(req.body);
    res.status(200).json(utilities.itemResponse({ user, token }, 200, 'Login successful'));
  } catch (error) {
    next(error);
  }
};
