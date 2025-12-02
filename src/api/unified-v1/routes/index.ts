import { Router } from 'express';
import router from './user';
const unifiedV1Router = Router();

unifiedV1Router.use('/user', router);

export default unifiedV1Router;
