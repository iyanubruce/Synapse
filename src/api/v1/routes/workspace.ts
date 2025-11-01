import { Router } from 'express';
import authenticate from '../../middlewares/user-auth';
import * as WorkspaceRequestHandler from '../../request-handlers/workspace';
import {} from '../../../validations/workspace';

const workspace = Router();
workspace.use(authenticate());

workspace.get('/overview', WorkspaceRequestHandler.overview);
export default workspace;
