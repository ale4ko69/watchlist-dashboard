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
