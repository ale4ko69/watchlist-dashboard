import request from 'supertest';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createApp } from './app.js';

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
