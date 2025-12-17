import { Router } from 'express';
import authenticate from '../../middlewares/user-auth';
import { validate } from '../../middlewares/validate';
import { AssignFunctionToProviderSchema } from '../../../validations/routing';
import { isAdmin } from '../../middlewares/isAdmin';
import * as routingRequestHandler from '../../request-handlers/routing';

const routingRouter = Router();
routingRouter.use(authenticate());

routingRouter.post(
  '/providers/:providerId/functions',
  isAdmin,
  validate(AssignFunctionToProviderSchema),
  routingRequestHandler.assignFunctionToProvider
);

routingRouter.get('/', routingRequestHandler.getWorkspaceRouting);
routingRouter.get('/functions/available', routingRequestHandler.getAvailableFunctions);
export default routingRouter;
