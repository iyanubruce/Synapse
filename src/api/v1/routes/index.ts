import { Router } from 'express';

import authRouter from './auth';
import KybRouter from './compliance';
const v1Router = Router();

v1Router.use('/auth', authRouter);
v1Router.use('/kyb', KybRouter);
export default v1Router;
