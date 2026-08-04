import { timingSafeEqual } from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import { config } from '../config/env';

const API_KEY_HEADER = 'x-api-key';

/** Constant-time comparison so the check does not leak the key byte by byte. */
function keysMatch(provided: string, expected: string): boolean {
  const a = Buffer.from(provided, 'utf8');
  const b = Buffer.from(expected, 'utf8');
  if (a.length !== b.length) {
    return false;
  }
  return timingSafeEqual(a, b);
}

/**
 * Security middleware: requires a valid `x-api-key` header.
 * Rejects unauthorized requests with a 401 JSON error payload.
 */
export function requireAPIKey(req: Request, res: Response, next: NextFunction): void {
  const provided = req.header(API_KEY_HEADER);

  if (!provided) {
    res.status(401).json({
      success: false,
      error: {
        status: 401,
        code: 'API_KEY_MISSING',
        message: `Missing '${API_KEY_HEADER}' header.`,
      },
    });
    return;
  }

  if (!keysMatch(provided, config.apiKey)) {
    res.status(401).json({
      success: false,
      error: {
        status: 401,
        code: 'API_KEY_INVALID',
        message: 'Invalid API key.',
      },
    });
    return;
  }

  next();
}
