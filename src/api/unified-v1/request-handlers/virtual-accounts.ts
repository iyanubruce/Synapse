import { Request, Response, NextFunction } from 'express';
import * as VirtualAccountsController from '../controllers/virtual-accounts';
import { errResponse } from '../../../utils/response';
import { UnassignedFunctionRoutingError } from '../../../errors';

export const getAllVirtualAccounts = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const environment = res.locals.environment;
    const provider = req.query.provider as string;
    const data = await VirtualAccountsController.getAllVirtualAccounts(workspaceId, provider, environment, req.query);
    return errResponse(res, data, 200);
  } catch (error) {
    next(error);
  }
};

export const getVirtualAccount = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const environment = res.locals.environment;
    const provider = req.query.provider as string;
    const { accountId } = req.params;
    const data = await VirtualAccountsController.getVirtualAccount(workspaceId, provider, accountId, environment);
    return errResponse(res, data, 200);
  } catch (error) {
    next(error);
  }
};

export const createVirtualAccount = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const environment = res.locals.environment;
    const provider = req.query.provider as string;
    const { userId } = req.params;
    const data = await VirtualAccountsController.createVirtualAccount(workspaceId, provider, userId, req.body, environment);
    return errResponse(res, data, 201);
  } catch (error) {
    next(error);
  }
};

export const createUserAndVirtualAccount = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const environment = res.locals.environment;
    const provider = req.query.provider as string;
    const data = await VirtualAccountsController.createUserAndVirtualAccount(workspaceId, provider, req.body, environment);
    return errResponse(res, data, 201);
  } catch (error) {
    next(error);
  }
};
export const updateVirtualAccount = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const environment = res.locals.environment;
    const provider = req.query.provider as string;
    const { accountId } = req.params;
    const data = await VirtualAccountsController.updateVirtualAccount(workspaceId, provider, accountId, req.body, environment);
    return errResponse(res, data, 200);
  } catch (error) {
    next(error);
  }
};

export const deactivateVirtualAccount = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const environment = res.locals.environment;
    const provider = req.query.provider as string;
    const { accountId } = req.params;
    await VirtualAccountsController.deactivateVirtualAccount(workspaceId, provider, accountId, environment);
    return errResponse(res, { message: 'Virtual account deactivated successfully' }, 200);
  } catch (error) {
    next(error);
  }
};

export const reactivateVirtualAccount = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const environment = res.locals.environment;
    const provider = req.query.provider as string;
    const { accountId } = req.params;
    await VirtualAccountsController.reactivateVirtualAccount(workspaceId, provider, accountId, environment);
    return errResponse(res, { message: 'Virtual account reactivated successfully' }, 200);
  } catch (error) {
    next(error);
  }
};

export const simulateDepositToVirtualAccount = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const environment = res.locals.environment;
    const provider = req.query.provider as string;
    const { accountId } = req.params;
    const data = await VirtualAccountsController.simulateDepositToVirtualAccount(
      workspaceId,
      provider,
      accountId,
      req.body,
      environment
    );
    return errResponse(res, data, 200);
  } catch (error) {
    next(error);
  }
};

export const getAllVirtualAccountTransactions = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const environment = res.locals.environment;
    const provider = req.query.provider as string;
    const data = await VirtualAccountsController.getAllVirtualAccountTransactions(workspaceId, provider, req.query, environment);
    return errResponse(res, data, 200);
  } catch (error) {
    next(error);
  }
};
