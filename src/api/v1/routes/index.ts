import { Router } from 'express';

import authRouter from './auth';
import KybRouter from './compliance';
import fileRouter from './file';

const v1Router = Router();

v1Router.use('/auth', authRouter);
v1Router.use('/kyb', KybRouter);
v1Router.use('/files', fileRouter);

export default v1Router;
