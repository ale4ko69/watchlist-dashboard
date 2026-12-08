import { Router } from 'express';
import { z } from 'zod';
import { PAGE_SIZE } from '../pagination.js';

const pageSchema = z.coerce.number().int().min(1).max(100000).default(1);
const memberSchema = z.enum(['anna', 'max']);

export function createMembersRouter(store) {
  const router = Router();
  router.get('/api/members', (_request, response) => response.json({ members: store.members }));
  router.get('/api/members/:memberId', (request, response, next) => {
    const page = pageSchema.safeParse(request.query.page);
    if (!page.success) return response.status(400).json({ error: { code: 'INVALID_PAGE' } });
    const member = memberSchema.safeParse(request.params.memberId);
    if (!member.success) return response.status(404).json({ error: { code: 'NOT_FOUND' } });
    request.validated = { memberId: member.data, page: page.data };
    next();
  }, (request, response) => {
    const { memberId, page } = request.validated;
    const list = request.watchlistSession.memberships[memberId].slice().sort();
    const bySymbol = new Map(store.instruments.map((item) => [item.symbol, item]));
    response.json({
      member: store.members.find((item) => item.id === memberId),
      instruments: list.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE).map((symbol) => bySymbol.get(symbol)),
      page, total: list.length, latestImport: request.watchlistSession.imports[memberId] ?? null,
    });
  });
  return router;
}
