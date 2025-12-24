import { Request, Response, NextFunction } from 'express';
import * as WalletsController from '../controllers/wallets';
import { errResponse } from '../../../utils/response';

export const retrieveWalletBalance = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const environment = res.locals.environment;
    const provider = req.query.provider as string;
    const { userId } = req.params;
    const { chain, currency } = req.query;
    const data = await WalletsController.retrieveWalletBalance(
      workspaceId,
      provider,
      userId,
      chain as string,
      currency as string,
      environment
    );
    return errResponse(res, data, 200);
  } catch (error) {
    next(error);
  }
};

export const addWallets = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const environment = res.locals.environment;
    const provider = req.query.provider as string;
    console.log('Provider in addWallets handler:', provider);
    const { userId } = req.params;
    const { chains } = req.body;
    const data = await WalletsController.addWallets(workspaceId, provider, userId, chains, environment);
    return errResponse(res, data, 201);
  } catch (error) {
    next(error);
  }
};

export const listExternalWallets = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const environment = res.locals.environment;
    const provider = req.query.provider as string;
    const { userId } = req.params;
    const data = await WalletsController.listExternalWallets(workspaceId, provider, userId, req.query, environment);
    return errResponse(res, data, 200);
  } catch (error) {
    next(error);
  }
};

export const retrieveExternalWallet = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const environment = res.locals.environment;
    const provider = req.query.provider as string;
    const { userId, externalWalletId } = req.params;
    const data = await WalletsController.retrieveExternalWallet(workspaceId, provider, userId, externalWalletId, environment);
    return errResponse(res, data, 200);
  } catch (error) {
    next(error);
  }
};

export const createExternalWallet = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const environment = res.locals.environment;
    const provider = req.query.provider as string;
    const { userId } = req.params;
    const data = await WalletsController.createExternalWallet(workspaceId, provider, userId, req.body, environment);
    return errResponse(res, data, 201);
  } catch (error) {
    next(error);
  }
};

export const listWalletDeposits = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const environment = res.locals.environment;
    const { userId } = req.params;
    const { provider, ...filters } = req.query as any;
    const data = await WalletsController.listWalletDeposits(workspaceId, provider, userId, filters, environment);
    return errResponse(res, data, 200);
  } catch (error) {
    next(error);
  }
};

export const retrieveWalletDeposit = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const environment = res.locals.environment;
    const provider = req.query.provider as string;
    const { userId, depositId } = req.params;
    const data = await WalletsController.retrieveWalletDeposit(workspaceId, provider, userId, depositId, environment);
    return errResponse(res, data, 200);
  } catch (error) {
    next(error);
  }
};

export const listWalletAccounts = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const environment = res.locals.environment;
    const provider = req.query.provider as string;
    const data = await WalletsController.listWalletAccounts(workspaceId, provider, req.query, environment);
    return errResponse(res, data, 200);
  } catch (error) {
    next(error);
  }
};

export const fetchWalletAccount = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const environment = res.locals.environment;
    const provider = req.query.provider as string;
    const { accountId } = req.params;
    const data = await WalletsController.fetchWalletAccount(workspaceId, provider, accountId, environment);
    return errResponse(res, data, 200);
  } catch (error) {
    next(error);
  }
};

export const fetchDeposit = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const environment = res.locals.environment;
    const provider = req.query.provider as string;
    const { depositId } = req.params;
    const data = await WalletsController.fetchDeposit(workspaceId, provider, depositId, environment);
    return errResponse(res, data, 200);
  } catch (error) {
    next(error);
  }
};

export const listDeposits = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const environment = res.locals.environment;
    const provider = req.query.provider as string;
    const data = await WalletsController.listDeposits(workspaceId, provider, req.query, environment);
    return errResponse(res, data, 200);
  } catch (error) {
    next(error);
  }
};

export const mockDeposit = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const environment = res.locals.environment;
    const provider = req.query.provider as string;
    const data = await WalletsController.mockDeposit(workspaceId, provider, req.body, environment);
    return errResponse(res, data, 201);
  } catch (error) {
    next(error);
  }
};

export const getWallets = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const environment = res.locals.environment;
    const provider = req.query.provider as string;
    const data = await WalletsController.getWallets(workspaceId, provider, environment);
    return errResponse(res, data, 200);
  } catch (error) {
    next(error);
  }
};
