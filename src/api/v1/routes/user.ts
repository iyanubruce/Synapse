import { Router } from 'express';
import authenticate from '../../middlewares/user-auth';
import * as UserRequestHandlers from '../../request-handlers/user';

const userRouter = Router();
userRouter.use(authenticate());

userRouter.get('/me', UserRequestHandlers.getUser);

export default userRouter;
