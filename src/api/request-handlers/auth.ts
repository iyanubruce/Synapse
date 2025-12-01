import { RequestHandler } from 'express';
import * as authController from '../../controllers/auth';
import * as utilities from '../../helpers/utilities';
export const signup: RequestHandler = async (req, res, next) => {
  try {
    const { token, safeUser } = await authController.signup(req.body);
    res.send(utilities.itemResponse({ token, user: safeUser }, 201, 'Sign Up successful'));
  } catch (error) {
    next(error);
  }
};

export const login: RequestHandler = async (req, res, next) => {
  try {
    const { user, token } = await authController.login(req.body);
    res.status(200).json(utilities.itemResponse({ user, token }, 200, 'Login successful'));
  } catch (error) {
    next(error);
  }
};

export const passwordReset: RequestHandler = async (req, res, next) => {
  try {
    const email = await authController.passwordReset(req.params.email.toString());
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

export const validateAccessToken: RequestHandler = async (req, res, next) => {
  try {
    res.set({
      'Cache-Control': 'no-cache, no-store, must-revalidate',
      Pragma: 'no-cache',
      Expires: '0',
      ETag: '' // or omit ETag entirely; Express may auto-generate it
    });

    const isValid = await authController.validateAccessToken(req.headers.authorization?.toString() || '');
    return res.status(200).json({ success: true, valid: isValid });
  } catch (error) {
    next(error);
  }
};
