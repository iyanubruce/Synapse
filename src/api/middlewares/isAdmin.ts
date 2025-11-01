// middleware/isAdmin.ts
import { Request, Response, NextFunction } from 'express';
import { NotAuthorizedError, NotAuthenticatedError } from '../../errors';

export const isAdmin = (req: Request, res: Response, next: NextFunction) => {
  // req.user is already attached by your auth middleware
  if (!res.locals.user) {
    return next(new NotAuthenticatedError('Authentication required'));
  }

  if (res.locals.user.role !== 'admin') {
    return next(new NotAuthorizedError('Admin access required'));
  }

  next();
};
