import { RequestHandler } from 'express';
import * as routingController from '../../controllers/user';
import * as utilities from '../../helpers/utilities';

export const getUser: RequestHandler = async (req, res, next) => {
  try {
    const user = await routingController.getUser(res.locals.user._id);
    res.status(200).json(utilities.itemResponse(user, 200, 'user retrieved successfully'));
  } catch (error) {
    next(error);
  }
};
