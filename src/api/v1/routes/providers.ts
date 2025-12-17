import { Router } from 'express';
import authenticate from '../../middlewares/user-auth';
import { validate } from '../../middlewares/validate';
import { ConnectsProviderSchema } from '../../../validations/providers';
import { isAdmin } from '../../middlewares/isAdmin';
import * as providersRequestHandler from '../../request-handlers/providers';

const providersRouter = Router();
providersRouter.use(authenticate());

providersRouter.get('/', providersRequestHandler.getProviders);

providersRouter.post('/connect/:providerId', isAdmin, validate(ConnectsProviderSchema), providersRequestHandler.connectProvider);

// providersRouter.post(
//   '/disconnect/:providerId',
//   isAdmin,
//   validate(DisconnectProviderSchema),
//   providersRequestHandler.disconnectProvider
// );

providersRouter.get('/connected', providersRequestHandler.getConnectedProviders);

export default providersRouter;
