import { Router } from 'express';
import authenticate from '../../middlewares/user-auth';
import { validate } from '../../middlewares/validate';
import * as WorkspaceRequestHandler from '../../request-handlers/compliance';
import { verifyBusinessSchema } from 'src/validations/compliance';
const workspace = Router();
workspace.use(authenticate());

// workspace.post('/verify-business', validate(verifyBusinessSchema), WorkspaceRequestHandler.verifyBusiness);
// // workspace.post('/compliance-update', validate(updateKybSchema), WorkspaceRequestHandler.updateDetails);
// workspace.get('/status', WorkspaceRequestHandler.getKybStatus);
// workspace.get('/details', WorkspaceRequestHandler.getDetails);
export default workspace;
