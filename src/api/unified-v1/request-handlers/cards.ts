import { Request, Response, NextFunction } from 'express';
import * as CardsController from '../controllers/cards';
import { errResponse } from '../../../utils/response';

export const createCard = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const environment = res.locals.environment;
    const provider = req.query.provider as string;
    const { userId } = req.params;
    const data = await CardsController.createCard(workspaceId, provider, userId, req.body, environment);
    return errResponse(res, data, 201);
  } catch (error) {
    next(error);
  }
};

export const getCard = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const environment = res.locals.environment;
    const provider = req.query.provider as string;
    const { cardId } = req.params;
    const data = await CardsController.getCard(workspaceId, provider, cardId, environment);
    return errResponse(res, data, 200);
  } catch (error) {
    next(error);
  }
};

export const listCards = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const environment = res.locals.environment;
    const provider = req.query.provider as string;
    const data = await CardsController.listCards(workspaceId, provider, environment, req.query);
    return errResponse(res, data, 200);
  } catch (error) {
    next(error);
  }
};

export const fundCard = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const environment = res.locals.environment;
    const provider = req.query.provider as string;
    const data = await CardsController.fundCard(workspaceId, provider, req.body, environment);
    return errResponse(res, data, 200);
  } catch (error) {
    next(error);
  }
};

export const withdrawFromCard = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const environment = res.locals.environment;
    const provider = req.query.provider as string;
    const data = await CardsController.withdrawFromCard(workspaceId, provider, req.body, environment);
    return errResponse(res, data, 200);
  } catch (error) {
    next(error);
  }
};

export const freezeCard = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const environment = res.locals.environment;
    const provider = req.query.provider as string;
    const { cardId } = req.params;
    console.log('Freezing card with ID:', cardId);
    const data = await CardsController.freezeCard(workspaceId, provider, cardId, environment);
    return errResponse(res, data, 200);
  } catch (error) {
    next(error);
  }
};

export const unfreezeCard = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const environment = res.locals.environment;
    const provider = req.query.provider as string;
    const { cardId } = req.params;
    const data = await CardsController.unfreezeCard(workspaceId, provider, cardId, environment);
    return errResponse(res, data, 200);
  } catch (error) {
    next(error);
  }
};

export const updateSecureSettings = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const environment = res.locals.environment;
    const provider = req.query.provider as string;
    const { cardId } = req.params;
    const data = await CardsController.updateSecureSettings(workspaceId, provider, cardId, req.body, environment);
    return errResponse(res, data, 200);
  } catch (error) {
    next(error);
  }
};

export const terminateCard = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const environment = res.locals.environment;
    const provider = req.query.provider as string;
    const { cardId } = req.params;
    await CardsController.terminateCard(workspaceId, provider, cardId, environment);
    return errResponse(res, { message: 'Card terminated successfully' }, 200);
  } catch (error) {
    next(error);
  }
};

// Card Users
export const registerVirtualCardUser = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const environment = res.locals.environment;
    const provider = req.query.provider as string;
    const data = await CardsController.registerVirtualCardUser(workspaceId, provider, req.body, environment);
    return errResponse(res, data, 201);
  } catch (error) {
    next(error);
  }
};

export const listCardUsers = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const environment = res.locals.environment;
    const provider = req.query.provider as string;
    const data = await CardsController.listCardUsers(workspaceId, provider, environment);
    return errResponse(res, data, 200);
  } catch (error) {
    next(error);
  }
};

export const getCardUser = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const environment = res.locals.environment;
    const provider = req.query.provider as string;
    const { cardUserId } = req.params;
    const data = await CardsController.getCardUser(workspaceId, provider, cardUserId, environment);
    return errResponse(res, data, 200);
  } catch (error) {
    next(error);
  }
};
