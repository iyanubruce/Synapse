import { RequestHandler } from 'express';
import * as virtualAccountsController from '../../controllers/virtual-account';
import * as utilities from '../../helpers/utilities';
import { ObjectId } from 'mongodb';

export const getVirtualAccounts: RequestHandler = async (req, res, next) => {
  try {
    const workspaceId = res.locals.user.workspaceId;

    const virtualAccounts = await virtualAccountsController.getVirtualAccounts(workspaceId);

    res.status(200).json(utilities.itemResponse(virtualAccounts, 200, 'virtual accounts retrieved successfully'));
  } catch (error) {
    next(error);
  }
};

export const getVirtualAccountById: RequestHandler = async (req, res, next) => {
  try {
    const workspaceId = res.locals.user.workspaceId;
    const accountId = req.params.id;

    const virtualAccounts = await virtualAccountsController.getVirtualAccountById(workspaceId, accountId);
    res.status(200).json(utilities.itemResponse(virtualAccounts, 200, 'virtual account retrieved successfully'));
  } catch (error) {
    next(error);
  }
};

export const getExchangeRate: RequestHandler = async (req, res, next) => {
  try {
    const fromCurrency = req.query.from as string;
    const targetCurrency = req.query.to as string;

    const rate = await virtualAccountsController.getExchangeRate(fromCurrency, targetCurrency);

    res.status(200).json(utilities.itemResponse({ rate }, 200, 'exchange rate retrieved successfully'));
  } catch (error) {
    next(error);
  }
};

export const convertCurrency: RequestHandler = async (req, res, next) => {
  try {
    const workspaceId = res.locals.user.workspaceId;
    const { fromCurrency, targetCurrency, amountInFromCurrency: amount } = req.body;

    const convertedAmount = await virtualAccountsController.convertCurrency(workspaceId, fromCurrency, targetCurrency, amount);

    res.status(200).json(utilities.itemResponse({ convertedAmount }, 200, 'currency converted successfully'));
  } catch (error) {
    next(error);
  }
};

export const getWorkspaceTransactionHistory: RequestHandler = async (req, res, next) => {
  try {
    const workspaceId = res.locals.user.workspaceId;
    const limit = Number(req.query.limit) || 10;
    const page = Number(req.query.page) || 1;

    const data = await virtualAccountsController.getWorkspaceTransactionHistory(workspaceId, limit, page);

    res.status(200).json(utilities.itemResponse(data, 200, 'transaction history retrieved successfully'));
  } catch (error) {
    next(error);
  }
};

export const getFinancialAccountTransactionHistory: RequestHandler = async (req, res, next) => {
  try {
    const accountId = req.params.id;
    const workspaceId = res.locals.user.workspaceId;
    const limit = Number(req.query.limit) || 10;
    const page = Number(req.query.page) || 1;

    const data = await virtualAccountsController.getFinancialAccountTransactionHistory(
      new ObjectId(accountId),
      workspaceId,
      limit,
      page
    );

    res.status(200).json(utilities.itemResponse(data, 200, 'transaction history retrieved successfully'));
  } catch (error) {
    next(error);
  }
};
