import z from 'zod';
import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
export const validateRequest = (
  schema: z.ZodType<{
    body?: any;
    query?: any;
    params?: any;
  }>
) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = await schema.parseAsync({
        body: req.body,
        query: req.query,
        params: req.params
      });

      // Assign all validated data back
      req.body = result.body ?? req.body;
      req.query = result.query ?? req.query;
      req.params = result.params ?? req.params;

      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const errors = error.issues.reduce(
          (acc, issue) => {
            const source = issue.path[0] ? String(issue.path[0]) : 'unknown';
            const field = issue.path.slice(1).join('.') || '(root)';
            const key = `${source}.${field}`;
            acc[key.replace(/\.\./g, '.')] = issue.message;
            return acc;
          },
          {} as Record<string, string>
        );

        return res.status(400).json({
          status: 'error',
          message: 'Validation failed',
          errors
        });
      }
      next(error);
    }
  };
};
