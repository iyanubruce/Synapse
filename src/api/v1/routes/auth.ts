import { Router } from 'express';
import {
  signUpSchema,
  loginSchema,
  resetPasswordSchema,
  requestPasswordResetSchema,
  validateAccessTokenSchema
} from '../../../validations/user';
import { validate } from '../../middlewares/validate';
import * as AuthRequestHandler from '../../request-handlers/auth';
import { rateLimiter } from '../../middlewares/rate-limiter';
import { findUser } from '../../../database/repositories/user';
import JWT from '../../../helpers/jwt';

const authRouter = Router();

authRouter.post('/signup', validate(signUpSchema), AuthRequestHandler.signup);

authRouter.post(
  '/login',
  validate(loginSchema),
  rateLimiter(60 * 60 * 1000, 10, (req) => req.body.email?.toLowerCase().trim()),
  AuthRequestHandler.login
);

authRouter.post('/password-reset/:email', validate(requestPasswordResetSchema), AuthRequestHandler.passwordReset);

authRouter.post('/reset-password', validate(resetPasswordSchema), AuthRequestHandler.resetPassword);

authRouter.get('/validate-access-token', async (req, res, next) => {
  try {
    const { authorization } = req.headers;

    if (!authorization) {
      return res.json({ valid: false });
    }

    const [, token] = authorization.split(' ');

    if (!token) {
      return res.json({ valid: false });
    }

    const decoded = JWT.decode(token);

    const user = await findUser({
      filter: { id: decoded.id }
    });

    if (!user) {
      return res.json({ valid: false });
    }

    return res.json({ valid: true });
  } catch (error) {
    return res.json({ valid: false });
  }
});

export default authRouter;
