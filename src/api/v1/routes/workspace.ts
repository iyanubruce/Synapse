import { Router } from 'express';
import authenticate from '../../middlewares/user-auth';
import * as WorkspaceRequestHandler from '../../request-handlers/workspace';
import { validate } from '../../middlewares/validate';
import { submitWebhookUrlSchema } from '../../../validations/workspace';

const workspace = Router();
workspace.use(authenticate());

workspace.get('/overview', WorkspaceRequestHandler.overview);

workspace.get('/webhook-urls', WorkspaceRequestHandler.getWebhookUrls);

workspace.post('/submit-webhook', validate(submitWebhookUrlSchema), WorkspaceRequestHandler.handleWebhookSubmission);

export default workspace;
