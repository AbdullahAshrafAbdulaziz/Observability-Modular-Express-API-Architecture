import type { NextFunction, Request, Response } from 'express';
import { HttpError } from '../utils/http-error';

/** Catch-all for unmatched routes; hands a 404 to the error handler. */
export function notFound(req: Request, _res: Response, next: NextFunction): void {
  next(HttpError.notFound(`Route ${req.method} ${req.originalUrl} not found.`));
}
