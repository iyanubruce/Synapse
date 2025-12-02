import { Request, Response, NextFunction } from 'express';
import * as TransactionsController from '../controllers/transactions';
import { errResponse } from '../../../utils/response';

export const getAllTransactions = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const provider = req.query.provider as string;
    const data = await TransactionsController.getAllTransactions(workspaceId, provider, req.query);
    return errResponse(res, data, 200);
  } catch (error) {
    next(error);
  }
};

export const getTransaction = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const provider = req.query.provider as string;
    const { transactionId } = req.params;
    const data = await TransactionsController.getTransaction(workspaceId, provider, transactionId);
    return errResponse(res, data, 200);
  } catch (error) {
    next(error);
  }
};

export const createCryptoTransfer = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const provider = req.query.provider as string;
    const { userId } = req.params;
    const data = await TransactionsController.createCryptoTransfer(workspaceId, provider, req.body);
    return errResponse(res, data, 201);
  } catch (error) {
    next(error);
  }
};

export const createBatchCryptoTransfer = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const provider = req.query.provider as string;
    const { userId } = req.params;
    const { transfers } = req.body;
    const data = await TransactionsController.createBatchCryptoTransfer(workspaceId, provider, transfers);
    return errResponse(res, data, 201);
  } catch (error) {
    next(error);
  }
};
