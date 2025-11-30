import { Router } from 'express';
import authenticate from '../../middlewares/user-auth';
import { validate } from '../../middlewares/validate';
import { createApiKeySchema, decryptApiKeySchema } from '../../../validations/apikey';
import * as apiKeyRequestHandler from '../../request-handlers/apikey';
import { rateLimiter } from '../../middlewares/rate-limiter';

const apiKeyRouter = Router();

apiKeyRouter.use(authenticate());

apiKeyRouter.post(
  '/',
  validate(createApiKeySchema),
  rateLimiter(60 * 60 * 1000, 5, (req) => req.res?.locals.user._id),
  apiKeyRequestHandler.createApiKey
);

apiKeyRouter.get('/', apiKeyRequestHandler.getApiKeys);

apiKeyRouter.delete(
  '/:keyId',
  rateLimiter(60 * 60 * 1000, 10, (req) => req.res?.locals.user._id),
  apiKeyRequestHandler.deleteApiKey
);

apiKeyRouter.post('/decrypt', validate(decryptApiKeySchema), apiKeyRequestHandler.decryptApiKey);

export default apiKeyRouter;
