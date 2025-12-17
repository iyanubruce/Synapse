import { Request, Response, NextFunction } from 'express';
import * as BankAccountsController from '../controllers/bank-accounts';
import { errResponse } from '../../../utils/response';
import { BadRequestError } from '../../../errors';

export const listBankAccounts = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const { provider, userId, ...filter } = req.query;
    if (!provider) {
      throw new BadRequestError('Provider is required');
    }
    const data = await BankAccountsController.listBankAccounts(workspaceId, provider?.toString(), filter, userId?.toString());
    return errResponse(res, data, 200);
  } catch (error) {
    next(error);
  }
};

export const getBankAccount = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const provider = req.query.provider as string;
    const { accountId } = req.params;
    const data = await BankAccountsController.getBankAccount(workspaceId, provider, accountId);
    return errResponse(res, data, 200);
  } catch (error) {
    next(error);
  }
};

export const createBankAccount = async (req: Request, res: Response, next: NextFunction) => {
  try {
    console.log('reached');

    const workspaceId = res.locals.workspaceId;
    const provider = req.query.provider as string;

    const { userId } = req.params;
    const data = await BankAccountsController.createBankAccount(workspaceId, provider, userId, req.body);
    return errResponse(res, data, 201);
  } catch (error) {
    next(error);
  }
};

export const updateBankAccount = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const provider = req.query.provider as string;
    const { accountId } = req.params;
    const data = await BankAccountsController.updateBankAccount(workspaceId, provider, accountId, req.body);
    return errResponse(res, data, 200);
  } catch (error) {
    next(error);
  }
};

export const deleteBankAccount = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const provider = req.query.provider as string;
    const { accountId } = req.params;
    await BankAccountsController.deleteBankAccount(workspaceId, provider, accountId);
    return errResponse(res, { message: 'Bank account deleted successfully' }, 200);
  } catch (error) {
    next(error);
  }
};

// Whitelist handlers
export const addWhitelistAccount = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const provider = req.query.provider as string;
    const { accountId } = req.params;
    const data = await BankAccountsController.addWhitelistAccount(workspaceId, provider, accountId, req.body);
    return errResponse(res, data, 201);
  } catch (error) {
    next(error);
  }
};

export const listWhitelistAccounts = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const provider = req.query.provider as string;
    const { accountId } = req.params;
    const data = await BankAccountsController.listWhitelistAccounts(workspaceId, provider, accountId);
    return errResponse(res, data, 200);
  } catch (error) {
    next(error);
  }
};

export const removeWhitelistAccount = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const provider = req.query.provider as string;
    const { accountId, whitelistAccountId } = req.params;
    await BankAccountsController.removeWhitelistAccount(workspaceId, provider, accountId, whitelistAccountId);
    return errResponse(res, { message: 'Whitelist account removed successfully' }, 200);
  } catch (error) {
    next(error);
  }
};

export const clearWhitelistAccounts = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const provider = req.query.provider as string;
    const { accountId } = req.params;
    await BankAccountsController.clearWhitelistAccounts(workspaceId, provider, accountId);
    return errResponse(res, { message: 'Whitelist accounts cleared successfully' }, 200);
  } catch (error) {
    next(error);
  }
};

export const resolveBankAccount = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const provider = req.query.provider as string;
    const data = await BankAccountsController.resolveBankAccount(provider, req.body);
    return errResponse(res, data, 200);
  } catch (error) {
    next(error);
  }
};
