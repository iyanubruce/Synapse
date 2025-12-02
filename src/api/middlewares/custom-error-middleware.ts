import HttpStatus from 'http-status-codes';
import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
// import * as Sentry from '@sentry/node';
import { errResponse } from '../../utils/response';
import logger from '../../utils/logger';
import { isCelebrateError } from 'celebrate';
import ErrorHandler from '../../errors/errorHandler';
import { TokenExpiredError } from 'jsonwebtoken';

import { ZodError } from 'zod';

export type ZodFieldError = {
  field: string; // e.g. "email" or "address.city"
  message: string;
};

export const formatZodError = (err: ZodError): ZodFieldError[] => {
  return err.issues.map((issue) => ({
    field: issue.path.join('.'),
    message: issue.message
  }));
};

export default function handleErrors(err: Error, req: Request, res: Response, _next: NextFunction): Response {
  //   if (env.application.nodeEnv === 'production') {
  //     Sentry.captureException(err);
  //   }

  if (err instanceof ErrorHandler) {
    logger.error('HANDLED ERROR ==> ', err);
    return errResponse<string>(res, err.message, err.getHttpCode());
  }

  if (err instanceof z.ZodError) {
    const formattedErrors = err.issues.map((issue) => ({
      field: issue.path.join('.'),
      message: issue.message
    }));
    logger.info('Validation error', { errors: formattedErrors });

    logger.error(`VALIDATION ERROR ==> ${req.method} ${req.path}`, JSON.stringify(formattedErrors, null, 2));

    return res.status(HttpStatus.BAD_REQUEST).json({
      status: 'error',
      message: 'Validation failed. Please check your inputs.',
      data: formattedErrors
    });
  }

  if (err instanceof TokenExpiredError) {
    return errResponse<string>(res, 'Invalid token or code provided', 403);
  }
  if (isCelebrateError(err)) {
    const errorBody = err.details.get('body') || err.details.get('query') || err.details.get('params') || { details: [] };
    console.log(errorBody);
    const errors = errorBody.details.reduce((acc: { [key: string]: any }, val: { path: any[]; message: string }) => {
      const key = val.path.join('.');
      const message = val.message.replace(/['"]+/g, '');
      acc[key] = { message };
      return acc;
    }, {});

    logger.error(`VALIDATION ERROR ==> ${req.method} ${req.path} - ${JSON.stringify(errors)}`);

    return res.status(HttpStatus.BAD_REQUEST).json({
      status: 'error',
      message: 'Bad request. Please check your inputs',
      data: errors
    });
  }
  logger.error('INTERNAL SERVER ERROR --> ', {
    name: err.name,
    message: err.message,
    stack: err.stack,
    raw: JSON.stringify(err, Object.getOwnPropertyNames(err), 2)
  });

  return errResponse<string>(res, 'Internal server error, please report this to the support team', 500);
}

// src/utils/zodErrorFormatter.ts
