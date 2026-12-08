import express from 'express';
import { requestLogging } from './middleware/request-logging.js';
import { healthRouter } from './routes/health.js';
import { createSessionStore } from './repositories/session-store.js';
import { sessionMiddleware } from './middleware/session.js';
import { createMembersRouter } from './routes/members.js';
import { createImportsRouter } from './routes/imports.js';
import { createOverviewRouter } from './routes/overview.js';

export function createApp({ logger, webRoot, store = createSessionStore(), trustProxy = false } = {}) {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', trustProxy);
  app.use(requestLogging(logger));
  app.use(healthRouter);
  app.use('/api/members', sessionMiddleware(store));
  app.use('/api/overview', sessionMiddleware(store));
  app.use(createMembersRouter(store));
  app.use(createImportsRouter(store, logger));
  app.use(createOverviewRouter(store));
  app.use('/api', (_request, response) => {
    response.status(404).json({ error: { code: 'NOT_FOUND' } });
  });

  if (webRoot) {
    app.use(express.static(webRoot));
    app.get(['/', '/members', '/about'], (_request, response) => {
      response.sendFile('index.html', { root: webRoot });
    });
  }

  app.use((error, _request, response, next) => {
    if (response.headersSent) return next(error);
    const status = error.status === 404 ? 404 : 500;
    response.status(status).json({
      error: { code: status === 404 ? 'NOT_FOUND' : 'INTERNAL_ERROR' },
    });
  });
  return app;
}
