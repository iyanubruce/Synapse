import rateLimit, { RateLimitRequestHandler } from 'express-rate-limit';
import { Request } from 'express';
import { TooManyRequestsError } from '../../errors';

export const rateLimiter = (windowMs: number, max: number, keyGenerator: (req: Request) => string): RateLimitRequestHandler => {
  return rateLimit({
    windowMs,
    max,
    keyGenerator,
    handler: (req, res, next) => {
      next(new TooManyRequestsError('Too many requests, please try again later'));
    }
  });
};
