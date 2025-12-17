import Router from 'express';
import authenticate from '../middlewares/user-auth';
import * as workspacesRequestHandler from '../request-handlers/admin/workspaces';
import { validate } from '../middlewares/validate';
import { getAllWorkspacesSchema } from '../../validations/admin/workspace';

const workspaces = Router();
workspaces.use(authenticate(true));

workspaces.get('/', validate(getAllWorkspacesSchema), workspacesRequestHandler.getAllWorkspaces);

export default workspaces;
