import request from 'supertest';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createApp } from '../app.js';

test('returns API health and logs only safe request metadata', async () => {
  const messages = [];
  const logger = { info: (...entry) => messages.push(entry) };
  const response = await request(createApp({ logger }))
    .get('/api/health?note=private-query')
    .set('Cookie', 'session=private-cookie');

  assert.equal(response.status, 200);
  assert.deepEqual(response.body, { status: 'ok' });
  assert.equal(messages.length, 1);
  const [[message, metadata]] = messages;
  const { durationMs, ...details } = metadata;
  assert.equal(message, 'HTTP request completed');
  assert.ok(Number.isFinite(durationMs));
  assert.deepEqual(details, {
    requestId: response.headers['x-request-id'],
    method: 'GET',
    route: '/api/health',
    status: 200,
  });
  assert.ok(response.headers['x-request-id']);
});

test('returns a JSON error for an unknown API route', async () => {
  const messages = [];
  const logger = { info: (_event, metadata) => messages.push(metadata) };
  const response = await request(createApp({ logger })).get('/api/private-segment');

  assert.equal(response.status, 404);
  assert.deepEqual(response.body, { error: { code: 'NOT_FOUND' } });
  assert.equal(messages[0].route, 'unmatched');
  assert.equal(messages[0].status, 404);
});

test('member pages preserve identity and validate pagination', async () => {
  const app = createApp({ logger: { info() {} } });
  const agent = request.agent(app);
  const first = await agent.get('/api/members/anna');
  assert.equal(first.body.total, 42);
  assert.equal(first.body.instruments.length, 15);
  assert.equal(first.body.instruments.find((instrument) => instrument.symbol === 'DEMO01').description,
    'Provides cloud software that helps businesses organize operational data and measure performance.');
  const last = await agent.get('/api/members/anna?page=3');
  assert.equal(last.body.instruments.length, 12);
  assert.equal((await agent.get('/api/members/anna?page=0')).status, 400);
  assert.equal((await agent.get('/api/members/missing')).status, 404);
});

test('session store isolates changes and expires idle sessions', async () => {
  const { createSessionStore } = await import('../repositories/session-store.js');
  let time = 0;
  const store = createSessionStore({ now: () => time, idleMs: 100 });
  const first = store.get();
  const second = store.get();
  first.memberships.anna = [];
  assert.equal(store.get(second.id).memberships.anna.length, 42);
  time = 101;
  assert.equal(store.get(first.id).memberships.anna.length, 42);
});

test('HTTP sessions remain isolated, restart restores seed, and proxy HTTPS uses secure cookie', async () => {
  const { createSessionStore } = await import('../repositories/session-store.js');
  const store = createSessionStore();
  const app = createApp({ logger: { info() {} }, store, trustProxy: 1 });
  const first = request.agent(app);
  const second = request.agent(app);
  const secure = await request(app).get('/api/members/anna').set('X-Forwarded-Proto', 'https');
  assert.match(secure.headers['set-cookie'][0], /; Secure/);
  const initial = await first.get('/api/members/anna');
  const id = /watchlist_session=([^;]+)/.exec(initial.headers['set-cookie'][0])[1];
  store.get(id).memberships.anna = [];
  assert.equal((await first.get('/api/members/anna')).body.total, 0);
  assert.equal((await second.get('/api/members/anna')).body.total, 42);
  assert.equal((await request(createApp({ logger: { info() {} } })).get('/api/members/anna')).body.total, 42);
});

test('session capacity evicts oldest session and restores its seed', async () => {
  const { createSessionStore } = await import('../repositories/session-store.js');
  const store = createSessionStore({ maxSessions: 1 });
  const first = store.get();
  first.memberships.anna = [];
  store.get();
  assert.equal(store.get(first.id).memberships.anna.length, 42);
});
