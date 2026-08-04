import { Router } from 'express';
import { requireAPIKey } from '../middleware/require-api-key.middleware';
import { userRouter } from './user.routes';

/**
 * API root router. Mounted at /api by src/app.ts.
 * /api/health stays public; every other API route requires a valid x-api-key.
 */
export const apiRouter = Router();

apiRouter.get('/health', (_req, res) => {
  res.status(200).json({
    success: true,
    data: { status: 'ok', uptimeSeconds: Number(process.uptime().toFixed(3)) },
  });
});

apiRouter.use('/users', requireAPIKey, userRouter);
