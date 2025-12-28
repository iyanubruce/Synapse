import { Request, Response, NextFunction } from 'express';
import ApiKey from '../../database/models/apiKey';
import { encrypt } from '../../helpers/crypto';
import config from '../../config/env';
import { NotAuthenticatedError } from '../../errors';
import { WorkspaceFunctionRouting } from '../../database/models/workspace-function-routing';
export const verifyApiKey = () => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const apiKey = req.headers['x-api-key'] as string;

      if (!apiKey) {
        throw new NotAuthenticatedError('API key is required');
      }

      const hashedKey = encrypt(apiKey, config.crypto.credential_encryption_secret);
      const apiKeyDoc = await ApiKey.findOne({
        hashedKey,
        isActive: true
      });

      console.log('API Key Doc:', apiKeyDoc);

      if (!apiKeyDoc) {
        throw new NotAuthenticatedError('Invalid or inactive API key');
      }

      // Update last used timestamp
      apiKeyDoc.lastUsedAt = new Date();
      await apiKeyDoc.save();
      res.locals.environment = apiKeyDoc.type === 'sandbox' ? 'sandbox' : 'production';
      // Attach workspace ID to request for use in unified API
      res.locals.workspaceId = apiKeyDoc.workspaceId.toString();
      const routes = await WorkspaceFunctionRouting.find({ workspaceId: apiKeyDoc.workspaceId }).lean();
      console.log('Workspace Routing Routes:', routes);
      const routingMap: Record<string, string> = {};

      routes.forEach((route) => {
        routingMap[route.functionId] = route.providerId;
      });

      res.locals.routing = routingMap;

      next();
    } catch (error) {
      next(error);
    }
  };
};
