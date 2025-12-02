import { Request, Response, NextFunction } from 'express';
import { z, ZodError, ZodIssue } from 'zod';

export const validateBody = (schema: z.ZodType<any, any>) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      req.body = await schema.parseAsync(req.body);
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const errors = error.issues.reduce(
          (acc: Record<string, { message: string }>, err: ZodIssue) => {
            const path = err.path.join('.');
            acc[path] = {
              message: err.message
            };
            return acc;
          },
          {} as Record<string, { message: string }>
        );

        return res.status(400).json({
          status: 'error',
          message: 'Bad request. Please check your inputs',
          data: errors
        });
      }
      next(error);
    }
  };
};

export const validateQuery = (schema: z.ZodType<any, any>) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      req.query = await schema.parseAsync(req.query);
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const errors = error.issues.reduce(
          (acc: Record<string, { message: string }>, err: ZodIssue) => {
            const path = err.path.join('.');
            acc[path] = {
              message: err.message
            };
            return acc;
          },
          {} as Record<string, { message: string }>
        );

        return res.status(400).json({
          status: 'error',
          message: 'Bad request. Please check your inputs',
          data: errors
        });
      }
      next(error);
    }
  };
};

export const validateParams = (schema: z.ZodType<any, any>) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      req.params = await schema.parseAsync(req.params);
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const errors = error.issues.reduce(
          (acc: Record<string, { message: string }>, err: ZodIssue) => {
            const path = err.path.join('.');
            acc[path] = {
              message: err.message
            };
            return acc;
          },
          {} as Record<string, { message: string }>
        );

        return res.status(400).json({
          status: 'error',
          message: 'Bad request. Please check your inputs',
          data: errors
        });
      }
      next(error);
    }
  };
};
