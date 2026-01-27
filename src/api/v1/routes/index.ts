import { Router } from 'express';

import authRouter from './auth';
import fileRouter from './file';
import apiKeyRouter from './apikey';
import providersRouter from './providers';
import complianceRouter from './compliance';
import workspaceRouter from './workspace';
import routingRouter from './routing';
import userRouter from './user';
import transactionsRouter from './transactions';
import virtualAccountRouter from './virtual-account';
const v1Router = Router();

v1Router.use('/auth', authRouter);
v1Router.use('/files', fileRouter);
v1Router.use('/apikeys', apiKeyRouter);
v1Router.use('/providers', providersRouter);
v1Router.use('/compliance', complianceRouter);
v1Router.use('/workspace', workspaceRouter);
v1Router.use('/routing', routingRouter);
v1Router.use('/user', userRouter);
v1Router.use('/virtual-account', virtualAccountRouter);
v1Router.use('/transactions', transactionsRouter);

export default v1Router;
