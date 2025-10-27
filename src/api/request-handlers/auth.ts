import { RequestHandler } from 'express';
import * as authController from '../../controllers/auth';
import * as utilities from '../../helpers/utilities';
import config from '../../config/env';
export const signup: RequestHandler = async (req, res, next) => {
  try {
    const { token, safeUser } = await authController.signup(req.body);
    res.send(utilities.itemResponse(safeUser, 201, 'Sign Up successful'));
    res.cookie('token', token, utilities.cookieResponse(config.application.isProd));
  } catch (error) {
    next(error);
  }
};

export const login: RequestHandler = async (req, res, next) => {
  try {
    const { user, token } = await authController.login(req.body);
    res
      .status(200)
      .cookie('token', token, utilities.cookieResponse(config.application.isProd))
      .json(utilities.itemResponse(user, 200, 'Login successful'));
  } catch (error) {
    next(error);
  }
};

export const passwordReset: RequestHandler = async (req, res, next) => {
  try {
    const email = await authController.passwordReset(req.body);
    res.send(utilities.itemResponse(email, 200, 'Password Reset link sent'));
  } catch (error) {
    next(error);
  }
};

export const resetPassword: RequestHandler = async (req, res, next) => {
  try {
    await authController.resetPassword(req.body);
    res.send(utilities.itemResponse(null, 200, 'Password updated successfully'));
  } catch (error) {
    next(error);
  }
};
