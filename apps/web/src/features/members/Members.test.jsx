import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Members } from './Members.jsx';

afterEach(() => { cleanup(); jest.restoreAllMocks(); });

test('selects a member and navigates watchlist pages', async () => {
  global.fetch = jest.fn(async (url) => ({
    ok: true,
    json: async () => url === '/api/members'
      ? { members: [{ id: 'anna', name: 'Anna' }] }
      : { member: { name: 'Anna' }, instruments: [{ symbol: 'NOVA', market: 'DEMO-A' }], total: 42, page: Number(new URL(url, 'http://localhost').searchParams.get('page')) },
  }));
  const user = userEvent.setup();
  render(<Members />);
  await screen.findByRole('option', { name: 'Anna' });
  await user.selectOptions(screen.getByLabelText('Select member'), 'anna');
  expect(await screen.findByText('NOVA')).toBeTruthy();
  await user.click(screen.getByRole('button', { name: 'Next' }));
  expect(await screen.findByText('Page 2 of 3')).toBeTruthy();
  await user.click(screen.getByRole('button', { name: 'Next' }));
  expect(await screen.findByText('Page 3 of 3')).toBeTruthy();
  await user.selectOptions(screen.getByLabelText('Select member'), '');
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
  await screen.findByRole('option', { name: 'Anna' });
  await user.selectOptions(screen.getByLabelText('Select member'), 'anna');
  expect(await screen.findByText('No instruments yet.')).toBeTruthy();
  global.fetch.mockRejectedValueOnce(new Error('network'));
  await user.selectOptions(screen.getByLabelText('Select member'), 'max');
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
  await screen.findByRole('option', { name: 'Anna' });
  await user.selectOptions(screen.getByLabelText('Select member'), 'anna');
  const input = await screen.findByLabelText('CSV file');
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
  await screen.findByRole('option', { name: 'Anna' });
  await user.selectOptions(screen.getByLabelText('Select member'), 'anna');
  await user.upload(await screen.findByLabelText('CSV file'), new File(['symbol\nLUMA'], 'watch.csv', { type: 'text/csv' }));
  await user.click(screen.getByRole('button', { name: 'Import', exact: true }));
  expect(await screen.findByText(/import result could not be confirmed/i)).toBeTruthy();
});

test('treats server failure as an unknown import outcome', async () => {
  global.fetch = jest.fn(async (url, options) => {
    if (options?.method === 'POST') return { ok: false, status: 500, json: async () => ({ error: { code: 'INTERNAL_ERROR' } }) };
    return { ok: true, json: async () => url === '/api/members'
      ? { members: [{ id: 'anna', name: 'Anna' }] }
      : { member: { name: 'Anna' }, instruments: [], total: 0, page: 1 } };
  });
  const user = userEvent.setup();
  render(<Members />);
  await screen.findByRole('option', { name: 'Anna' });
  await user.selectOptions(screen.getByLabelText('Select member'), 'anna');
  await user.upload(await screen.findByLabelText('CSV file'), new File(['symbol\nLUMA'], 'watch.csv', { type: 'text/csv' }));
  await user.click(screen.getByRole('button', { name: 'Import', exact: true }));
  expect(await screen.findByText(/import result could not be confirmed/i)).toBeTruthy();
});
