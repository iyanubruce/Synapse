import { Router } from 'express';
import authenticate from '../../middlewares/user-auth';
import { validate } from '../../middlewares/validate';
import * as WorkspaceRequestHandler from '../../request-handlers/workspace';
import {} from '../../../validations/workspace';
const workspace = Router();
workspace.use(authenticate());

workspace.post('/overview', WorkspaceRequestHandler.overview);
export default workspace;
