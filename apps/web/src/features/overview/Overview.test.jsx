import { act, cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Overview } from './Overview.jsx';
import { useState } from 'react';

afterEach(cleanup);

function OverviewWithFilters() {
  const [filters, setFilters] = useState({ market: '', member: '', overlap: '', page: 1 });
  return <Overview filters={filters} setFilters={setFilters} />;
}

async function selectFilter(user, label, name) {
  await user.click(screen.getByRole('button', { name: label }));
  const options = await screen.findByRole('listbox');
  await user.click(within(options).getByRole('option', { name }));
}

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
  render(<OverviewWithFilters />);
  await screen.findByText('55 instruments');
  await user.click(screen.getByRole('button', { name: 'Next' }));
  await screen.findByText('Showing 16–30 of 55 instruments');
  await selectFilter(user, /\bMember\b/, 'Max');
  await selectFilter(user, /Overlap/, 'Shared');
  await selectFilter(user, /Market/, 'DEMO-B');
  await screen.findByText('Showing 1–1 of 1 instruments');
  expect(within(screen.getByRole('row', { name: /LUMA/ })).getByText('Anna, Max')).toBeTruthy();
  expect(within(screen.getByRole('row', { name: /LUMA/ })).getByText(/New/)).toBeTruthy();
  expect(global.fetch.mock.calls.at(-1)[0]).toContain('member=max');
  expect(global.fetch.mock.calls.at(-1)[0]).toContain('overlap=shared');
  expect(global.fetch.mock.calls.at(-1)[0]).toContain('market=DEMO-B');
});

test('shows empty results and errors', async () => {
  global.fetch = jest.fn().mockResolvedValueOnce({ ok: true, json: async () => ({ instruments: [], total: 0, page: 1 }) })
    .mockRejectedValueOnce(new Error('network'));
  const user = userEvent.setup();
  render(<OverviewWithFilters />);
  expect(await screen.findByText('No matching instruments.')).toBeTruthy();
  await selectFilter(user, /Market/, 'DEMO-A');
  expect((await screen.findByRole('alert')).textContent).toBe('Unable to load overview.');
});

test('keeps focus on Next while the next page loads and after it appears', async () => {
  const nextPage = Promise.withResolvers();
  const instrument = { symbol: 'LUMA', market: 'DEMO-B', followers: [{ name: 'Anna' }] };
  global.fetch = jest.fn()
    .mockResolvedValueOnce({ ok: true, json: async () => ({ instruments: [instrument], total: 42, page: 1 }) })
    .mockReturnValueOnce(nextPage.promise);
  const user = userEvent.setup();
  render(<OverviewWithFilters />);

  const next = await screen.findByRole('button', { name: 'Next' });
  act(() => next.focus());
  await user.keyboard('{Enter}');
  expect(screen.getByRole('status').textContent).toMatch(/Loading instruments/);
  expect(next.disabled).toBe(false);
  expect(document.activeElement).toBe(next);
  await user.keyboard('{Enter}');
  expect(global.fetch).toHaveBeenCalledTimes(2);

  nextPage.resolve({ ok: true, json: async () => ({ instruments: [{ ...instrument, symbol: 'NOVA' }], total: 42, page: 2 }) });
  await screen.findByRole('rowheader', { name: 'NOVA' });
  expect(screen.getByText('Showing 16–30 of 42 instruments')).toBeTruthy();
  expect(document.activeElement).toBe(next);
});
