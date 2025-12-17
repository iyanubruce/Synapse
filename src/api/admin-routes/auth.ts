import Router from 'express';
import { loginSchema } from '../../validations/user';
import { validate } from '../middlewares/validate';
import { rateLimiter } from '../middlewares/rate-limiter';
import * as AuthRequestHandler from '../request-handlers/admin/auth';
const authRouter = Router();

authRouter.post(
  '/login',
  validate(loginSchema),
  rateLimiter(60 * 60 * 1000, 10, (req) => req.body.email?.toLowerCase().trim()),
  AuthRequestHandler.login
);

export default authRouter;
