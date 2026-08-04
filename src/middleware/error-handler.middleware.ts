import type { NextFunction, Request, Response } from 'express';
import { config } from '../config/env';
import { HttpError } from '../utils/http-error';
import { logger } from '../utils/logger';

interface JsonBodyParseError extends Error {
  status?: number;
  type?: string;
}

/**
 * Terminal error handler. Every failure — thrown, forwarded via next(err), or
 * produced by express.json() on malformed payloads — becomes a JSON envelope.
 */
export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  next: NextFunction
): void {
  if (res.headersSent) {
    next(err);
    return;
  }

  if (err instanceof HttpError) {
    res.status(err.status).json({
      success: false,
      error: {
        status: err.status,
        message: err.message,
        ...(err.details !== undefined ? { details: err.details } : {}),
      },
    });
    return;
  }

  // Malformed JSON body from express.json().
  const parseError = err as JsonBodyParseError;
  if (parseError?.type === 'entity.parse.failed') {
    res.status(400).json({
      success: false,
      error: { status: 400, message: 'Request body is not valid JSON.' },
    });
    return;
  }

  const message = err instanceof Error ? err.message : 'Unknown error';
  logger.error('Unhandled error', { message });

  res.status(500).json({
    success: false,
    error: {
      status: 500,
      message: 'Internal Server Error',
      ...(config.nodeEnv === 'development' ? { details: message } : {}),
    },
  });
}
