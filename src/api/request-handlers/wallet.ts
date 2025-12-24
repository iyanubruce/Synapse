import { RequestHandler } from 'express';
import * as stripeController from '../../controllers/wallet';
import * as utilities from '../../helpers/utilities';
import { BadRequestError } from '../../errors';
import logger from '../../utils/logger';

/**
 * Step 1: Initialize account funding - creates a payment intent
 * Client receives clientSecret to collect payment details on frontend
 * After user confirms payment on frontend, webhook automatically funds the account
 */
export const initiateFundingPayment: RequestHandler = async (req, res, next) => {
  try {
    const response = await stripeController.initiateFundingPayment(req.body, res.locals.user.workspaceId);
    res
      .status(201)
      .json(utilities.itemResponse(response, 201, 'Payment intent created. Use clientSecret to complete payment on frontend.'));
  } catch (error) {
    logger.error('Failed to initiate account funding payment', { error });
    next(error);
  }
};

/**
 * Optional: Get payment intent status
 * Useful for frontend to check if payment has been confirmed yet
 */
export const getPaymentIntentStatus: RequestHandler = async (req, res, next) => {
  try {
    const result = await stripeController.getPaymentIntent(req.params.paymentIntentId);
    if (!result) {
      throw new BadRequestError('Invalid payment intent ID');
    }
    res.send(utilities.itemResponse(result, 200, 'Payment intent retrieved successfully'));
  } catch (error) {
    logger.error('Failed to get payment intent status', { error });
    next(error);
  }
};

export const getPaymentRequests: RequestHandler = async (req, res, next) => {
  try {
    const workspaceId = res.locals.user.workspaceId;
    const { limit, lastCharge } = req.query;
    const result = await stripeController.getPaymentRequests(workspaceId, Number(limit), lastCharge as string);
    res.send(utilities.itemResponse(result, 200, 'Payment requests retrieved successfully'));
  } catch (error) {
    logger.error('Failed to get payment requests', { error });
    next(error);
  }
};
