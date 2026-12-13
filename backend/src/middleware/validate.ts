import { NextFunction, Request, Response } from 'express';
import { ZodSchema, ZodError } from 'zod';

/**
 * Returns an Express middleware that validates req.body against `schema`.
 * On failure it passes a structured error to next() — the error handler
 * turns ZodError into a 400 with a `fields` map.
 */
export function validateBody(schema: ZodSchema) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.body ?? {});
    if (!result.success) {
      next(result.error);
      return;
    }
    // Replace req.body with the parsed (coerced + stripped) value
    req.body = result.data;
    next();
  };
}

/**
 * Returns an Express middleware that validates req.query against `schema`.
 */
export function validateQuery(schema: ZodSchema) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.query ?? {});
    if (!result.success) {
      next(result.error);
      return;
    }
    next();
  };
}

/**
 * Formats a ZodError into the standard `{ error, fields }` shape used across
 * the API.  Called from the centralized error handler.
 */
export function formatZodError(err: ZodError): { error: string; fields: Record<string, string> } {
  const fields: Record<string, string> = {};
  for (const issue of err.issues) {
    const key = issue.path.join('.') || 'body';
    if (!fields[key]) {
      fields[key] = issue.message;
    }
  }
  return { error: 'Validation failed', fields };
}
