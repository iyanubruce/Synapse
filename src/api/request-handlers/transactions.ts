import { RequestHandler } from 'express';
import * as transactionsController from '../../controllers/transactions';
import * as utilities from '../../helpers/utilities';

export const getAllTransactions: RequestHandler = async (req, res, next) => {
  try {
    const { workspaceId } = res.locals.user;
    const filters = req.query;

    const transactions = await transactionsController.getAllTransactions(workspaceId.toString(), filters as any);

    res.status(200).json(utilities.itemResponse(transactions, 200, 'Transactions retrieved successfully'));
  } catch (error) {
    next(error);
  }
};

export const getTransaction: RequestHandler = async (req, res, next) => {
  try {
    const { workspaceId } = res.locals.user;
    const { transactionId } = req.params;

    const transaction = await transactionsController.getTransaction(workspaceId.toString(), transactionId);

    res.status(200).json(utilities.itemResponse(transaction, 200, 'Transaction retrieved successfully'));
  } catch (error) {
    next(error);
  }
};

export const createCryptoTransfer: RequestHandler = async (req, res, next) => {
  try {
    const { workspaceId } = res.locals.user;
    const transferData = req.body;

    const transaction = await transactionsController.createCryptoTransfer(workspaceId.toString(), transferData);

    res.status(201).json(utilities.itemResponse(transaction, 201, 'Crypto transfer created successfully'));
  } catch (error) {
    next(error);
  }
};

export const createBatchCryptoTransfer: RequestHandler = async (req, res, next) => {
  try {
    const { workspaceId } = res.locals.user;
    const transferData = req.body;

    const transaction = await transactionsController.createBatchCryptoTransfer(workspaceId.toString(), transferData);

    res.status(201).json(utilities.itemResponse(transaction, 201, 'Batch crypto transfer created successfully'));
  } catch (error) {
    next(error);
  }
};
