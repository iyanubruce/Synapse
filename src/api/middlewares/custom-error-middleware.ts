import HttpStatus from 'http-status-codes';
import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
// import * as Sentry from '@sentry/node';
import env from '../../config/env';
import { errResponse } from '../../utils/response';
import logger from '../../utils/logger';
import ErrorHandler from '../../errors/errorHandler';
import { TokenExpiredError } from 'jsonwebtoken';

export default function handleErrors(err: Error, req: Request, res: Response, _next: NextFunction): Response {
  //   if (env.application.nodeEnv === 'production') {
  //     Sentry.captureException(err);
  //   }

  if (err instanceof ErrorHandler) {
    logger.error('HANDLED ERROR ==> ', err);
    return errResponse<string>(res, err.message, err.getHttpCode());
  }

  if (err instanceof ZodError) {
    const errors = err.issues.reduce(
      (acc, issue) => {
        const path = issue.path.join('.');
        acc[path] = { message: issue.message };
        return acc;
      },
      {} as Record<string, { message: string }>
    );

    logger.error(`VALIDATION ERROR ==> ${req.method} ${req.path} - ${JSON.stringify(errors)}`);

    return res.status(HttpStatus.BAD_REQUEST).json({
      status: 'error',
      message: 'Validation failed. Please check your inputs.',
      data: errors
    });
  }

  if (err instanceof TokenExpiredError) {
    return errResponse<string>(res, 'Invalid token or code provided', 403);
  }

  logger.error('INTERNAL SERVER ERROR --> ', {
    name: err.name,
    message: err.message,
    stack: err.stack,
    raw: JSON.stringify(err, Object.getOwnPropertyNames(err), 2)
  });

  return errResponse<string>(res, 'Internal server error, please report this to the support team', 500);
}
