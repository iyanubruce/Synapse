// src/middlewares/validate.ts
import { NextFunction, Request, Response } from 'express';
import { ZodObject } from 'zod';

export const validate = (schema: ZodObject<any>) => {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      schema.parse(req.body);
      next();
    } catch (error: any) {
      return res.status(400).json({
        error: 'Validation failed',
        details: error.errors.map((e: any) => ({
          path: e.path.join('.'),
          message: e.message
        }))
      });
    }
  };
};
