import { Router } from 'express';
import { signUpSchema, loginSchema } from '../../../validations/user';
import { validate } from '../../middlewares/validate';
import * as AuthRequestHandler from '../../request-handlers/auth';
import { rateLimiter } from '../../middlewares/rate-limiter';

const authRouter = Router();

authRouter.post('/signup', validate(signUpSchema), AuthRequestHandler.signup);

authRouter.post(
  '/login',
  validate(loginSchema),
  rateLimiter(60 * 60 * 1000, 10, (req) => req.body.email?.toLowerCase().trim()),
  AuthRequestHandler.login
);
