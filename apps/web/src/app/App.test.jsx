import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { App } from './App.jsx';

afterEach(cleanup);

test('renders the overview and navigates to Members and About', async () => {
  global.fetch = jest.fn(async (url) => ({ ok: true, json: async () => url.startsWith('/api/overview')
    ? { instruments: [], total: 0, page: 1 } : { members: [] } }));
  const user = userEvent.setup();
  render(<MemoryRouter><App /></MemoryRouter>);

  expect(screen.getByRole('heading', { name: 'Watchlist Dashboard' })).toBeTruthy();
  expect(screen.getByRole('heading', { name: 'Overview' })).toBeTruthy();
  await user.click(screen.getByRole('link', { name: 'Members' }));
  expect(screen.getByRole('heading', { name: 'Members' })).toBeTruthy();
  expect(screen.getByRole('link', { name: 'Members' }).getAttribute('aria-current')).toBe('page');
  await user.click(screen.getByRole('link', { name: 'About' }));
  expect(screen.getByRole('heading', { name: 'About this dashboard' })).toBeTruthy();
});
