import Router from 'express';

import kybRouter from './kyb';
import workspaceRouter from './workspaces';
import authRouter from './auth';
const adminRouter = Router();

adminRouter.use('/kyb', kybRouter);
adminRouter.use('/workspaces', workspaceRouter);
adminRouter.use('/auth', authRouter);
export default adminRouter;
