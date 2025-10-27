import { Router } from 'express';
import authenticate from '../../middlewares/user-auth';
import { validate } from '../../middlewares/validate';
import * as WorkspaceRequestHandler from '../../request-handlers/compliance';
import {} from '../../../validations/workspace';
const workspace = Router();
workspace.use(authenticate());

workspace.post('/overview', WorkspaceRequestHandler.overview);
// workspace.post('/compliance-update', validate(updateKybSchema), WorkspaceRequestHandler.updateDetails);
workspace.get('/status', WorkspaceRequestHandler.getKybStatus);
workspace.get('/details', WorkspaceRequestHandler.getDetails);
export default workspace;
