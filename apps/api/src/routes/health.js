import { Router } from 'express';

export const healthRouter = Router();

healthRouter.get('/api/health', (_request, response) => {
  response.json({ status: 'ok' });
});
