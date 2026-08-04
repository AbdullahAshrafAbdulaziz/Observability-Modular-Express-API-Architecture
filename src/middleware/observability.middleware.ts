import type { NextFunction, Request, Response } from 'express';
import { logger } from '../utils/logger';

/**
 * Global observability middleware.
 *
 * Logs, for every incoming request:
 *   - timestamp of arrival (ISO 8601)
 *   - HTTP method
 *   - URL path
 *   - processing execution time in milliseconds
 *   - resulting status code
 *
 * Timing uses process.hrtime.bigint() (monotonic, nanosecond resolution) and is
 * emitted on the response 'finish' event so the duration covers the whole
 * middleware/controller/service pipeline, not just the handler.
 */
export function observability(req: Request, res: Response, next: NextFunction): void {
  const receivedAt = new Date().toISOString();
  const startedAt = process.hrtime.bigint();

  res.on('finish', () => {
    const durationMs = Number(process.hrtime.bigint() - startedAt) / 1_000_000;

    logger.raw(
      `[${receivedAt}] ${req.method} ${req.originalUrl} ` +
        `-> ${res.statusCode} (${durationMs.toFixed(3)} ms)`
    );
  });

  next();
}
