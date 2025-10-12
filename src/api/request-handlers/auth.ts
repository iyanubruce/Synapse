import { RequestHandler } from 'express';
import * as authController from '../../controllers/auth';
import * as utilities from '../../helpers/utilities';

export const signup: RequestHandler = async (req, res, next) => {
  try {
    const result = await authController.signup(req.body);
    utilities.itemResponse(res, 201, result);
  } catch (error) {
    next(error);
  }
};

export const login: RequestHandler = async (req, res, next) => {
  try {
    const result = await authController.login(req.body);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};
