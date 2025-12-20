import { Request, Response, NextFunction } from 'express';
import * as KycController from '../controllers/kyc';
import { errResponse } from '../../../utils/response';
import * as HifiBridgeInterfaces from '../../../interfaces/hifi-bridge';
export const listAllKycStatuses = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const provider = req.query.provider as string;
    const data = await KycController.listAllKycStatuses(workspaceId, provider, req.query);
    return errResponse(res, data, 200);
  } catch (error) {
    next(error);
  }
};

export const retrieveKycInfo = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const provider = req.query.provider as string;
    const { userId } = req.params;
    const data = await KycController.retrieveKycInfo(workspaceId, provider, userId);
    return errResponse(res, data, 200);
  } catch (error) {
    next(error);
  }
};

export const retrieveKycStatus = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const provider = req.query.provider as string;
    const { userId } = req.params;
    const { rails } = req.query;
    const data = await KycController.retrieveKycStatus(workspaceId, provider, userId, rails as HifiBridgeInterfaces.RailsEnum);
    return errResponse(res, data, 200);
  } catch (error) {
    next(error);
  }
};

export const retrieveKycRequirements = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const provider = req.query.provider as string;
    const { userId } = req.params;
    const { rails } = req.query;
    const data = await KycController.retrieveKycRequirements(workspaceId, provider, userId, rails as any);
    return errResponse(res, data, 200);
  } catch (error) {
    next(error);
  }
};

export const generateKycLink = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    console.log('req.params:', req.params, ' req.query, req.body);');

    const { userId } = req.params;
    const provider = req.query.provider as string;
    const linkData = req.body;
    const data = await KycController.generateKycLink(workspaceId, userId, provider, linkData);
    return errResponse(res, data, 201);
  } catch (error) {
    next(error);
  }
};

export const updateKyc = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const { provider, ...updateData } = req.body;
    const { userId } = req.params;
    const data = await KycController.updateKyc(workspaceId, provider, userId, updateData);
    return errResponse(res, data, 200);
  } catch (error) {
    next(error);
  }
};

export const submitKyc = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const { provider, ...submitData } = req.body;
    const { userId } = req.params;
    const data = await KycController.submitKyc(workspaceId.toString(), provider, userId, submitData);
    return errResponse(res, data, 201);
  } catch (error) {
    next(error);
  }
};

export const upgradePersonKyc = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const { provider, ...upgradeData } = req.body;
    const { userId } = req.params;
    const data = await KycController.upgradePersonKyc(workspaceId, provider, userId, upgradeData);
    return errResponse(res, data, 200);
  } catch (error) {
    next(error);
  }
};

export const getSupportedCountries = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const provider = req.query.provider as string;
    const data = await KycController.getSupportedCountries(provider);
    return errResponse(res, data, 200);
  } catch (error) {
    next(error);
  }
};

export const getCountryRequirements = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const provider = req.query.provider as string;
    const { countryCode } = req.params;
    const data = await KycController.getCountryRequirements(provider, countryCode);
    return errResponse(res, data, 200);
  } catch (error) {
    next(error);
  }
};
