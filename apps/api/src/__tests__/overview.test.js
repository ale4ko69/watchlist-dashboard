import assert from 'node:assert/strict';
import { test } from 'node:test';
import request from 'supertest';
import { createApp } from '../app.js';
import { createSessionStore } from '../repositories/session-store.js';

test('filters before pagination and counts overlap across all members', async () => {
  const app = createApp({ logger: { info() {} } });
  const agent = request.agent(app);
  const pages = await Promise.all([1, 2, 3, 4].map((page) => agent.get(`/api/overview?page=${page}`)));
  assert.equal(pages[0].body.total, 55);
  assert.deepEqual(pages.map((page) => page.body.instruments.length), [15, 15, 15, 10]);
  assert.equal(new Set(pages.flatMap((page) => page.body.instruments.map((item) => item.symbol))).size, 55);
  const luma = pages.flatMap((page) => page.body.instruments).find((instrument) => instrument.symbol === 'LUMA');
  assert.equal(luma.description, 'Provides cloud software that helps businesses organize operational data and measure performance.');
  assert.equal((await agent.get('/api/overview?member=max&overlap=shared')).body.total, 29);
  assert.equal((await agent.get('/api/overview?market=bad')).status, 400);
  await agent.post('/api/members/max/imports').attach('file', Buffer.from('symbol\nLUMA\n'), 'list.csv');
  const rows = (await agent.get('/api/overview?member=max&overlap=shared')).body.instruments;
  assert.equal(rows[0].symbol, 'LUMA');
  assert.deepEqual(rows[0].followers.map((person) => person.name), ['Anna', 'Max']);
});

test('new indicator follows latest successful import and survives failed import', async () => {
  const store = createSessionStore();
  const session = store.get();
  session.memberships.anna = ['LUMA'];
  session.memberships.max = ['NOVA'];
  const agent = request.agent(createApp({ store, logger: { info() {} } }));
  agent.jar.setCookie(`watchlist_session=${session.id}; Path=/`);
  session.memberships.anna = [];
  session.memberships.max = [];
  assert.equal((await agent.get('/api/overview')).body.total, 0);
  session.memberships.anna = ['NOVA', 'LUMA'];
  session.memberships.max = [];
  await agent.post('/api/members/max/imports').attach('file', Buffer.from('symbol\nLUMA\nORBI'), 'list.csv');
  const sample = (await agent.get('/api/overview')).body;
  assert.equal(sample.total, 3);
  assert.equal(sample.instruments.find((row) => row.symbol === 'LUMA').followers.length, 2);
  assert.equal(sample.instruments.find((row) => row.symbol === 'ORBI').isNew, true);
  session.memberships.anna = ['LUMA'];
  session.memberships.max = ['NOVA'];
  await agent.post('/api/members/max/imports').attach('file', Buffer.from('symbol\nNOVA\nDEMO01'), 'list.csv');
  assert.equal((await agent.get('/api/overview')).body.instruments.find((row) => row.symbol === 'DEMO01').isNew, true);
  await agent.post('/api/members/max/imports').attach('file', Buffer.from('symbol\nUNKNOWN'), 'list.csv');
  assert.equal((await agent.get('/api/overview')).body.instruments.find((row) => row.symbol === 'DEMO01').isNew, true);
  await agent.post('/api/members/anna/imports').attach('file', Buffer.from('symbol\nLUMA'), 'list.csv');
  assert.equal((await agent.get('/api/overview')).body.instruments.some((row) => row.isNew), false);
});
