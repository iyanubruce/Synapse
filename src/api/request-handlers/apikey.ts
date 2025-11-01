import { RequestHandler } from 'express';
import { ObjectId } from 'mongodb';
import * as apiKeyController from '../../controllers/apikey';
import * as utilities from '../../helpers/utilities';

export const createApiKey: RequestHandler = async (req, res, next) => {
  try {
    const apiKey = await apiKeyController.createApiKey(res.locals.user.workspaceId, req.body);
    res.status(201).json(utilities.itemResponse(apiKey, 201, 'API Key created successfully'));
  } catch (error) {
    next(error);
  }
};

export const getApiKeys: RequestHandler = async (req, res, next) => {
  try {
    const apiKeys = await apiKeyController.getApiKeys(res.locals.user.workspaceId);
    res.status(200).json(utilities.itemResponse(apiKeys, 200, 'API Keys retrieved successfully'));
  } catch (error) {
    next(error);
  }
};
//TODO::
export const deleteApiKey: RequestHandler = async (req, res, next) => {
  try {
    await apiKeyController.deleteApiKey(res.locals.user.workspaceId, new ObjectId(req.params.keyId));
    res.status(200).json(utilities.itemResponse(null, 200, 'API Key deleted successfully'));
  } catch (error) {
    next(error);
  }
};

export const decryptApiKey: RequestHandler = async (req, res, next) => {
  try {
    const decryptedKey = await apiKeyController.decryptApiKey(req.body.incomingKey, res.locals.user.workspaceId);
    res.status(200).json(utilities.itemResponse(decryptedKey, 200, 'API Key decrypted successfully'));
  } catch (error) {
    next(error);
  }
};
