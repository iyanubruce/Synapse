import { Request, Response, NextFunction } from 'express';
import * as PayoutsController from '../controllers/payouts';
import { errResponse } from '../../../utils/response';

// Payout Destinations
export const createPayoutDestination = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const environment = res.locals.environment;
    const provider = req.query.provider as string;
    const { userId } = req.params;
    const data = await PayoutsController.createPayoutDestination(workspaceId, provider, userId, req.body, environment);
    return errResponse(res, data, 201);
  } catch (error) {
    next(error);
  }
};

export const listPayoutDestinations = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const environment = res.locals.environment;
    const provider = req.query.provider as string;
    console.log('Request - Listing payout destinations for workspace:', workspaceId, 'userId:', req.query.userId);
    const data = await PayoutsController.listPayoutDestinations(
      workspaceId,
      provider,
      req.query.userId as string | undefined,
      environment
    );
    return errResponse(res, data, 200);
  } catch (error) {
    next(error);
  }
};

export const fetchPayoutDestination = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const environment = res.locals.environment;
    const provider = req.query.provider as string;
    const { userId, destinationId } = req.params;
    const data = await PayoutsController.fetchPayoutDestination(workspaceId, provider, destinationId, environment);
    return errResponse(res, data, 200);
  } catch (error) {
    next(error);
  }
};

// Payouts
export const createPayout = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const environment = res.locals.environment;
    const provider = req.query.provider as string;
    const { userId } = req.params;
    const data = await PayoutsController.createPayout(workspaceId, provider, userId, req.body, environment);
    return errResponse(res, data, 201);
  } catch (error) {
    next(error);
  }
};

export const fetchPayout = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const environment = res.locals.environment;
    const provider = req.query.provider as string;
    const { payoutId } = req.params;
    const data = await PayoutsController.fetchPayout(workspaceId, provider, payoutId, environment);
    return errResponse(res, data, 200);
  } catch (error) {
    next(error);
  }
};

export const listPayouts = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const environment = res.locals.environment;
    const provider = req.query.provider as string;
    const data = await PayoutsController.listPayouts(workspaceId, provider, req.query, environment);
    return errResponse(res, data, 200);
  } catch (error) {
    next(error);
  }
};

export const finalizePayout = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const environment = res.locals.environment;
    const provider = req.query.provider as string;
    const { payoutId } = req.params;
    const data = await PayoutsController.finalizePayout(workspaceId, provider, payoutId, environment);
    return errResponse(res, data, 200);
  } catch (error) {
    next(error);
  }
};

export const attachPayoutDocument = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const environment = res.locals.environment;
    const provider = req.query.provider as string;
    const { payoutId } = req.params;
    const data = await PayoutsController.attachPayoutDocument(
      workspaceId,
      provider,
      payoutId,
      req.file!.buffer,
      req.file!.originalname,
      req.body.name,
      req.body.type,
      environment
    );
    return errResponse(res, data, 200);
  } catch (error) {
    next(error);
  }
};

// Beneficiaries
export const addBeneficiary = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const environment = res.locals.environment;
    const provider = req.query.provider as string;
    const data = await PayoutsController.addBeneficiary(workspaceId, provider, req.body, environment);
    return errResponse(res, data, 201);
  } catch (error) {
    next(error);
  }
};

export const getBeneficiary = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const environment = res.locals.environment;
    const provider = req.query.provider as string;
    const { userId, beneficiaryId } = req.params;
    const data = await PayoutsController.getBeneficiary(workspaceId, provider, beneficiaryId, environment);
    return errResponse(res, data, 200);
  } catch (error) {
    next(error);
  }
};

export const listBeneficiaries = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const environment = res.locals.environment;
    const providerQ = req.query.provider as string;
    const { provider, ...rest } = req.query;
    const data = await PayoutsController.listBeneficiaries(workspaceId, providerQ, rest, environment);
    return errResponse(res, data, 200);
  } catch (error) {
    next(error);
  }
};

// Supported Banks
export const listSupportedBanks = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const environment = res.locals.environment;
    const provider = req.query.provider as string;
    const { countryCode } = req.params;
    const data = await PayoutsController.listSupportedBanks(
      workspaceId,
      provider,
      countryCode,
      req.query.currency as string,
      environment
    );
    return errResponse(res, data, 200);
  } catch (error) {
    next(error);
  }
};

// Exchange Rates
export const getAllExchangeRates = async (req: Request, res: Response, next: NextFunction) => {
  try {
    console.log('Request - Getting all exchange rates');
    const workspaceId = res.locals.workspaceId;
    const environment = res.locals.environment;
    const provider = req.query.provider as string;
    const data = await PayoutsController.getAllExchangeRates(workspaceId, provider, environment);
    return errResponse(res, data, 200);
  } catch (error) {
    next(error);
  }
};

export const getExchangeRateByCurrency = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const environment = res.locals.environment;
    const provider = req.query.provider as string;
    const { currency } = req.params;
    const data = await PayoutsController.getExchangeRateByCurrency(
      workspaceId,
      provider,
      currency,
      req.query.toCurrency as string,
      environment
    );
    return errResponse(res, data, 200);
  } catch (error) {
    next(error);
  }
};
