import { AnyZodObject, ZodError } from 'zod';
import { RequestHandler } from 'express';
import { AppError } from '../errors/app.error';

export const validate = (schema: AnyZodObject): RequestHandler => (req, _res, next) => {
  try {
    schema.parse({
      body: req.body,
      params: req.params,
      query: req.query
    });
    next();
  } catch (error) {
    if (error instanceof ZodError) {
      return next(new AppError(error.errors.map((issue) => issue.message).join(', '), 422));
    }
    return next(error);
  }
};
