import assert from 'node:assert/strict';
import { test } from 'node:test';
import request from 'supertest';
import { createApp } from '../app.js';

test('replacement is atomic and invalid rows report their locations', async () => {
  const logs = [];
  const app = createApp({ logger: { info: (...args) => logs.push(args) } });
  const agent = request.agent(app);
  const upload = (text) => agent.post('/api/members/max/imports').attach('file', Buffer.from(text), 'watch.csv');
  assert.equal((await upload('symbol\nLUMA\nDEMO01\n')).status, 200);
  const rejected = await upload('symbol\nLUMA\nunknown\nluma\n');
  assert.equal(rejected.status, 400);
  assert.deepEqual(rejected.body.errors.map((error) => error.line), [3, 4]);
  const member = await agent.get('/api/members/max');
  assert.equal(member.body.total, 2);
  assert.deepEqual(member.body.instruments.map((item) => item.symbol), ['DEMO01', 'LUMA']);
  assert.equal((await upload('symbol\n')).status, 400);
  assert.equal((await upload('wrong\nLUMA\n')).status, 400);
  assert.equal((await upload('"symbol,name,market,simulated_price_usd,simulated_target_usd"\nLUMA\n')).status, 400);
  assert.equal((await upload('symbol\n' + 'LUMA\n'.repeat(1001))).status, 400);
  assert.deepEqual((await upload(Buffer.from([0xff]))).body.errors, [{ reason: 'Unable to read CSV.' }]);
  const malformed = await upload('symbol\r\nLUMA\r\n"unclosed');
  assert.equal(malformed.status, 400);
  assert.deepEqual(malformed.body.errors, [{ line: 3, reason: 'Unable to read CSV.' }]);
  assert.equal((await upload('symbol\n' + 'X'.repeat(1024 * 1024))).status, 400);
  const multiline = await upload('symbol\n"BAD\nVALUE"\n');
  assert.equal(multiline.body.errors[0].line, 2);
  const crMultiline = await upload('symbol\r"BAD\rVALUE"\r');
  assert.equal(crMultiline.body.errors[0].line, 2);
  const crlfMultiline = await upload('symbol\r\n"BAD\r\nVALUE"\r\n');
  assert.equal(crlfMultiline.body.errors[0].line, 2);
  assert.equal((await upload('symbol\n\nBAD\n')).body.errors[0].line, 3);
  assert.equal((await upload('symbol\r\n\r\nBAD\r\n')).body.errors[0].line, 3);
  assert.equal((await upload('\uFEFFsymbol\nBAD\n')).body.errors[0].line, 2);
  assert.equal((await upload('\uFEFFsymbol\r\n\r\n"é\r\nX"\r\n')).body.errors[0].line, 3);
  const manyRows = await upload('symbol\n' + Array.from({ length: 1000 }, () => 'X'.repeat(900)).join('\n'));
  assert.equal(manyRows.body.errors.length, 1000);
  assert.equal(manyRows.body.errors.at(-1).line, 1001);
  assert.equal((await agent.post('/api/members/unknown/imports').attach('file', Buffer.from('symbol\nLUMA'), 'x.csv')).status, 404);
  assert.equal((await agent.post('/api/members/max/imports').field('extra', 'value').attach('file', Buffer.from('symbol\nLUMA'), 'x.csv')).status, 400);
  assert.equal((await agent.get('/api/members/max')).body.total, 2);
  assert.equal((await request.agent(app).get('/api/members/max')).body.total, 42);
  assert.ok(!JSON.stringify(logs).includes('unknown'));
});

test('rich CSV replaces membership without changing catalog metadata', async () => {
  const app = createApp({ logger: { info() {} } });
  const first = request.agent(app);
  const second = request.agent(app);
  const header = 'symbol,name,market,simulated_price_usd,simulated_target_usd\n';
  const upload = (csv) => first.post('/api/members/max/imports').attach('file', Buffer.from(csv), 'watch.csv');
  const original = (await second.get('/api/overview?member=anna')).body.instruments;
  assert.equal((await upload(header + 'LUMA,Updated Luma,DEMO-B,12.50,18.75\n')).status, 200);
  const accepted = (await first.get('/api/members/max')).body.instruments[0];
  assert.notEqual(accepted.name, 'Updated Luma');
  assert.notEqual(accepted.simulated_price_usd, '12.50');
  const failed = await upload(header + 'LUMA,Another name,DEMO-A,1.00,2.00\nNOVA,Bad name,DEMO-A,no,2.00\n');
  assert.equal(failed.status, 400);
  assert.equal(failed.body.errors[0].line, 3);
  assert.deepEqual((await first.get('/api/members/max')).body.instruments, [accepted]);
  assert.deepEqual((await second.get('/api/overview?member=anna')).body.instruments, original);
});

test('rich CSV errors use physical lines across quoted fields and blank lines', async () => {
  const app = createApp({ logger: { info() {} } });
  const csv = [
    'symbol,name,market,simulated_price_usd,simulated_target_usd',
    'LUMA,"Lumé,',
    'Instrument",DEMO-A,1.00,2.00',
    '',
    ' luma ,Duplicate,DEMO-B,1.00,2.00',
    'NOVA,Invalid market,OTHER,1.00,2.00',
  ].join('\r\n');

  const rejected = await request(app).post('/api/members/max/imports').attach('file', Buffer.from(csv), 'watch.csv');
  assert.equal(rejected.status, 400);
  assert.deepEqual(rejected.body.errors, [
    { line: 5, reason: 'Duplicate symbol; first occurrence on line 2.' },
    { line: 6, reason: 'Invalid name, market, or price.' },
  ]);
});
