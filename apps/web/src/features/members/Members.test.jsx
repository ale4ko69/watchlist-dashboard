import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Members } from './Members.jsx';

afterEach(() => { cleanup(); jest.restoreAllMocks(); });

async function selectMember(user, name) {
  await user.click(screen.getByRole('button', { name: /Select member/ }));
  const options = await screen.findByRole('listbox');
  await user.click(await within(options).findByRole('option', { name }));
}

test('selects a member and navigates watchlist pages', async () => {
  global.fetch = jest.fn(async (url) => ({
    ok: true,
    json: async () => url === '/api/members'
      ? { members: [{ id: 'anna', name: 'Anna' }] }
      : { member: { name: 'Anna' }, instruments: [{ symbol: 'NOVA', market: 'DEMO-A' }], total: 42, page: Number(new URL(url, 'http://localhost').searchParams.get('page')) },
  }));
  const user = userEvent.setup();
  render(<Members />);
  await selectMember(user, 'Anna');
  const table = await screen.findByRole('grid', { name: 'Anna instruments' });
  expect(within(table).getByRole('rowheader', { name: 'NOVA' })).toBeTruthy();
  await user.click(screen.getByRole('button', { name: 'Next' }));
  expect(await screen.findByText('Showing 16–30 of 42 instruments')).toBeTruthy();
  await user.click(screen.getByRole('button', { name: 'Next' }));
  expect(await screen.findByText('Showing 31–42 of 42 instruments')).toBeTruthy();
  await selectMember(user, 'Select a member');
  expect(screen.queryByText('NOVA')).toBeNull();
});

test('shows an empty watchlist and a request error', async () => {
  global.fetch = jest.fn(async (url) => ({
    ok: true,
    json: async () => url === '/api/members'
      ? { members: [{ id: 'anna', name: 'Anna' }, { id: 'max', name: 'Max' }] }
      : { member: { name: 'Anna' }, instruments: [], total: 0, page: 1 },
  }));
  const user = userEvent.setup();
  render(<Members />);
  await selectMember(user, 'Anna');
  expect(await screen.findByText('No instruments yet.')).toBeTruthy();
  global.fetch.mockRejectedValueOnce(new Error('network'));
  await selectMember(user, 'Max');
  await screen.findByRole('alert');
  expect(screen.getByRole('alert').textContent).toBe('Unable to load watchlist.');
});

test('uploads a file and displays rejected row errors', async () => {
  global.fetch = jest.fn(async (url, options) => {
    if (options?.method === 'POST') {
      return { ok: false, status: 400, json: async () => ({ status: 'rejected', errors: [{ line: 3, reason: 'Unknown symbol.' }] }) };
    }
    return { ok: true, json: async () => url === '/api/members'
      ? { members: [{ id: 'anna', name: 'Anna' }] }
      : { member: { name: 'Anna' }, instruments: [], total: 0, page: 1 } };
  });
  const user = userEvent.setup();
  render(<Members />);
  await selectMember(user, 'Anna');
  const input = await screen.findByLabelText(/Choose file/);
  await user.upload(input, new File(['symbol\nunknown'], 'watch.csv', { type: 'text/csv' }));
  await user.click(screen.getByRole('button', { name: 'Import' }));
  expect(await screen.findByText('Line 3: Unknown symbol.')).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Import' }).disabled).toBe(true);
});

test('reports an unknown outcome when the response is lost', async () => {
  global.fetch = jest.fn(async (url, options) => {
    if (options?.method === 'POST') throw new Error('connection lost');
    return { ok: true, json: async () => url === '/api/members'
      ? { members: [{ id: 'anna', name: 'Anna' }] }
      : { member: { name: 'Anna' }, instruments: [], total: 0, page: 1 } };
  });
  const user = userEvent.setup();
  render(<Members />);
  await selectMember(user, 'Anna');
  await user.upload(await screen.findByLabelText(/Choose file/), new File(['symbol\nLUMA'], 'watch.csv', { type: 'text/csv' }));
  await user.click(screen.getByRole('button', { name: 'Import', exact: true }));
  expect(await screen.findByText(/import result could not be confirmed/i)).toBeTruthy();
});

test.each([
  ['server failure', { ok: false, status: 500, body: { error: { code: 'INTERNAL_ERROR' } } }],
  ['a successful HTTP response with an empty JSON object', { ok: true, status: 200, body: {} }],
])('treats %s as an unknown import outcome', async (_scenario, { body, ...response }) => {
  global.fetch = jest.fn(async (url, options) => {
    if (options?.method === 'POST') return { ...response, json: async () => body };
    return { ok: true, json: async () => url === '/api/members'
      ? { members: [{ id: 'anna', name: 'Anna' }] }
      : { member: { name: 'Anna' }, instruments: [], total: 0, page: 1 } };
  });
  const user = userEvent.setup();
  render(<Members />);
  await selectMember(user, 'Anna');
  await user.upload(await screen.findByLabelText(/Choose file/), new File(['symbol\nLUMA'], 'watch.csv', { type: 'text/csv' }));
  await user.click(screen.getByRole('button', { name: 'Import', exact: true }));
  expect((await screen.findByRole('alert')).textContent).toMatch(/import result could not be confirmed/i);
  expect(screen.queryByText('Watchlist imported.')).toBeNull();
  expect(global.fetch.mock.calls.filter(([url]) => url === '/api/members/anna?page=1')).toHaveLength(2);
});
