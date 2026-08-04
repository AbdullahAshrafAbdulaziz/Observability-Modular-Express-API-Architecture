import path from 'node:path';
import express, { type Express } from 'express';
import { apiRouter } from './routes';
import { errorHandler } from './middleware/error-handler.middleware';
import { notFound } from './middleware/not-found.middleware';
import { observability } from './middleware/observability.middleware';

/**
 * Builds the Express application and wires the middleware pipeline.
 *
 * Order matters:
 *   1. observability   — starts the timer before anything else runs
 *   2. express.json()  — JSON payload parsing
 *   3. static assets   — the browser-based API tester in /public
 *   4. /api routes     — routes -> controllers -> services
 *   5. notFound        — unmatched URLs
 *   6. errorHandler    — terminal JSON error formatting
 */
export function createApp(): Express {
  const app = express();

  app.disable('x-powered-by');

  app.use(observability);
  app.use(express.json({ limit: '100kb' }));
  app.use(express.urlencoded({ extended: true }));

  // dist/app.js -> ../public, src/app.ts -> ../public. Both resolve to <root>/public.
  app.use(express.static(path.resolve(__dirname, '..', 'public')));

  app.use('/api', apiRouter);

  app.use(notFound);
  app.use(errorHandler);

  return app;
}
