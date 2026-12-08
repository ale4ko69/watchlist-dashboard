import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Overview } from './Overview.jsx';
import { useState } from 'react';

afterEach(cleanup);

test('combines filters, preserves all followers and resets the page', async () => {
  global.fetch = jest.fn(async (url) => {
    const query = new URL(url, 'http://localhost').searchParams;
    return { ok: true, json: async () => ({
      instruments: [{ symbol: 'LUMA', market: 'DEMO-B', followers: [{ name: 'Anna' }, { name: 'Max' }], isNew: true }],
      total: query.get('member') ? 1 : 55,
      page: Number(query.get('page')),
    }) };
  });
  const user = userEvent.setup();
  function Wrapper() {
    const [filters, setFilters] = useState({ market: '', member: '', overlap: '', page: 1 });
    return <Overview filters={filters} setFilters={setFilters} />;
  }
  render(<Wrapper />);
  await screen.findByText('55 instruments');
  await user.click(screen.getByRole('button', { name: 'Next' }));
  await screen.findByText('Page 2 of 3');
  await user.selectOptions(screen.getByLabelText('Member'), 'max');
  await user.selectOptions(screen.getByLabelText('Overlap'), 'shared');
  await user.selectOptions(screen.getByLabelText('Market'), 'DEMO-B');
  await screen.findByText('Page 1 of 1');
  expect(within(screen.getByRole('row', { name: /LUMA/ })).getByText('Anna, Max')).toBeTruthy();
  expect(within(screen.getByRole('row', { name: /LUMA/ })).getByText(/New/)).toBeTruthy();
  expect(global.fetch.mock.calls.at(-1)[0]).toContain('member=max');
  expect(global.fetch.mock.calls.at(-1)[0]).toContain('overlap=shared');
  expect(global.fetch.mock.calls.at(-1)[0]).toContain('market=DEMO-B');
});

test('shows empty results and errors', async () => {
  global.fetch = jest.fn().mockResolvedValueOnce({ ok: true, json: async () => ({ instruments: [], total: 0, page: 1 }) })
    .mockRejectedValueOnce(new Error('network'));
  function Wrapper() {
    const [filters, setFilters] = useState({ market: '', member: '', overlap: '', page: 1 });
    return <Overview filters={filters} setFilters={setFilters} />;
  }
  const user = userEvent.setup();
  render(<Wrapper />);
  expect(await screen.findByText('No matching instruments.')).toBeTruthy();
  await user.selectOptions(screen.getByLabelText('Market'), 'DEMO-A');
  expect((await screen.findByRole('alert')).textContent).toBe('Unable to load overview.');
});
