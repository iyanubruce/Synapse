import { Request, Response, NextFunction } from 'express';
import ApiKey from '../../database/models/apiKey';
import { encrypt } from '../../helpers/crypto';
import config from '../../config/env';
import { NotAuthenticatedError } from '../../errors';

export const verifyApiKey = () => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const apiKey = req.headers['x-api-key'] as string;

      if (!apiKey) {
        throw new NotAuthenticatedError('API key is required');
      }

      const hashedKey = await encrypt(apiKey, config.crypto.credential_encryption_secret);
      const apiKeyDoc = await ApiKey.findOne({
        hashedKey,
        isActive: true
      });
      if (!apiKeyDoc) {
        throw new NotAuthenticatedError('Invalid or inactive API key');
      }

      // Update last used timestamp
      apiKeyDoc.lastUsedAt = new Date();
      await apiKeyDoc.save();

      // Attach workspace ID to request for use in unified API
      res.locals.workspaceId = apiKeyDoc.workspaceId.toString();

      next();
    } catch (error) {
      next(error);
    }
  };
};
