import { Request, Response, NextFunction } from 'express';
import * as KycController from '../controllers/kyc';
import { errResponse } from '../../../utils/response';
import * as HifiBridgeInterfaces from '../../../interfaces/hifi-bridge';
export const listAllKycStatuses = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const environment = res.locals.environment;
    const provider = req.query.provider as string;
    const data = await KycController.listAllKycStatuses(workspaceId, provider, req.query, environment);
    return errResponse(res, data, 200);
  } catch (error) {
    next(error);
  }
};

export const retrieveKycInfo = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const environment = res.locals.environment;
    const provider = req.query.provider as string;
    const { userId } = req.params;
    const data = await KycController.retrieveKycInfo(workspaceId, provider, userId, environment);
    return errResponse(res, data, 200);
  } catch (error) {
    next(error);
  }
};

export const retrieveKycStatus = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const environment = res.locals.environment;
    const provider = req.query.provider as string;
    const { userId } = req.params;
    const { rails } = req.query;
    const data = await KycController.retrieveKycStatus(
      workspaceId,
      provider,
      userId,
      rails as HifiBridgeInterfaces.RailsEnum,
      environment
    );
    return errResponse(res, data, 200);
  } catch (error) {
    next(error);
  }
};

export const retrieveKycRequirements = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const environment = res.locals.environment;
    const provider = req.query.provider as string;
    const { userId } = req.params;
    const { rails } = req.query;
    const data = await KycController.retrieveKycRequirements(workspaceId, provider, userId, rails as any, environment);
    return errResponse(res, data, 200);
  } catch (error) {
    next(error);
  }
};

export const generateKycLink = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const environment = res.locals.environment;
    console.log('req.params:', req.params, ' req.query, req.body);');

    const { userId } = req.params;
    const provider = req.query.provider as string;
    const linkData = req.body;
    const data = await KycController.generateKycLink(workspaceId, userId, provider, linkData, environment);
    return errResponse(res, data, 201);
  } catch (error) {
    next(error);
  }
};

export const updateKyc = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const environment = res.locals.environment;
    const { provider, ...updateData } = req.body;
    const { userId } = req.params;
    const data = await KycController.updateKyc(workspaceId, provider, userId, updateData, environment);
    return errResponse(res, data, 200);
  } catch (error) {
    next(error);
  }
};

export const submitKyc = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const environment = res.locals.environment;
    const { provider, ...submitData } = req.body;
    const { userId } = req.params;
    const data = await KycController.submitKyc(workspaceId.toString(), provider, userId, submitData, environment);
    return errResponse(res, data, 201);
  } catch (error) {
    next(error);
  }
};

export const upgradePersonKyc = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const environment = res.locals.environment;
    const { provider, ...upgradeData } = req.body;
    const { userId } = req.params;
    const data = await KycController.upgradePersonKyc(workspaceId, provider, userId, upgradeData, environment);
    return errResponse(res, data, 200);
  } catch (error) {
    next(error);
  }
};

export const getSupportedCountries = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const environment = res.locals.environment;
    const provider = req.query.provider as string;
    const data = await KycController.getSupportedCountries(provider, environment);
    return errResponse(res, data, 200);
  } catch (error) {
    next(error);
  }
};

export const getCountryRequirements = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const environment = res.locals.environment;
    const provider = req.query.provider as string;
    const { countryCode } = req.params;
    const data = await KycController.getCountryRequirements(provider, countryCode, environment);
    return errResponse(res, data, 200);
  } catch (error) {
    next(error);
  }
};
