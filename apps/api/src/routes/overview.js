import { Router } from 'express';
import { z } from 'zod';
import { PAGE_SIZE } from '../pagination.js';

const schema = z.object({
  page: z.coerce.number().int().min(1).max(100000).default(1),
  market: z.enum(['DEMO-A', 'DEMO-B']).optional(),
  member: z.enum(['anna', 'max']).optional(),
  overlap: z.enum(['shared', 'single']).optional(),
}).strict();

export function createOverviewRouter(store) {
  const router = Router();
  router.get('/api/overview', (request, response, next) => {
    const result = schema.safeParse(request.query);
    if (!result.success) return response.status(400).json({ error: { code: 'INVALID_FILTER' } });
    request.filters = result.data;
    return next();
  }, (request, response) => {
    const { page, market, member, overlap } = request.filters;
    const session = request.watchlistSession;
    const latest = new Set(session.latestSuccess?.newSymbols ?? []);
    const rows = store.instruments.map((instrument) => ({
      ...instrument,
      followers: store.members.filter((person) => session.memberships[person.id].includes(instrument.symbol)),
      isNew: latest.has(instrument.symbol),
    })).filter((row) => row.followers.length > 0)
      .filter((row) => !market || row.market === market)
      .filter((row) => !member || row.followers.some((person) => person.id === member))
      .filter((row) => !overlap || (overlap === 'shared' ? row.followers.length >= 2 : row.followers.length === 1))
      .sort((a, b) => a.symbol.localeCompare(b.symbol));
    response.json({ instruments: rows.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE), total: rows.length, page });
  });
  return router;
}
