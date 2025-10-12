import { Router } from 'express';
import * as userRequestHandler from '../../request-handlers/user';
import authenticate from '../../middlewares/user-auth';
import { rateLimiter } from '../../middlewares/rate-limiter';

const userRouter = Router();
userRouter.use(authenticate());

authRouter.post('/signup', createUserSchema, AuthRequestHandler.signup);
