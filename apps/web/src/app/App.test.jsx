import { cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { App } from './App.jsx';

afterEach(cleanup);

function renderApp() {
  global.fetch = jest.fn(async (url) => ({
    ok: true,
    json: async () => url.startsWith('/api/overview')
      ? { instruments: [], total: 0, page: 1 }
      : { members: [] },
  }));
  render(<MemoryRouter><App /></MemoryRouter>);
  return userEvent.setup();
}

async function openMenu(user) {
  await user.click(screen.getByRole('button', { name: 'Open Watchlist menu' }));
  const drawer = await screen.findByRole('dialog', { name: 'Watchlist navigation' });
  return within(drawer).getByRole('navigation', { name: 'Main navigation' });
}

test('navigates from Dashboard to Members and About through the drawer', async () => {
  const user = renderApp();
  expect(screen.getByRole('heading', { name: 'Dashboard' })).toBeTruthy();

  const dashboardMenu = await openMenu(user);
  expect(within(dashboardMenu).getByRole('link', { name: 'Dashboard' }).getAttribute('aria-current')).toBe('page');
  expect(within(dashboardMenu).getByRole('link', { name: 'Download demo CSV' }).getAttribute('download')).toBe('max-demo.csv');
  await user.click(within(dashboardMenu).getByRole('link', { name: 'Members' }));

  const membersHeading = await screen.findByRole('heading', { name: 'Members' });
  await waitFor(() => expect(document.activeElement).toBe(membersHeading));
  const membersMenu = await openMenu(user);
  expect(within(membersMenu).getByRole('link', { name: 'Members' }).getAttribute('aria-current')).toBe('page');
  await user.click(within(membersMenu).getByRole('link', { name: 'About' }));
  const aboutHeading = await screen.findByRole('heading', { name: 'About' });
  await waitFor(() => expect(document.activeElement).toBe(aboutHeading));
});

test('opens the drawer with the keyboard and returns focus to its trigger on dismissal', async () => {
  const user = renderApp();
  await screen.findByText('No matching instruments.');
  const trigger = screen.getByRole('button', { name: 'Open Watchlist menu' });
  await user.tab();
  expect(document.activeElement).toBe(trigger);
  await user.keyboard('{Enter}');
  const close = await screen.findByRole('button', { name: 'Close Watchlist menu' });
  expect(document.activeElement).toBe(close);
  await user.keyboard('{Escape}');
  await waitFor(() => {
    expect(screen.queryByRole('dialog', { name: 'Watchlist navigation' })).toBeNull();
    expect(document.activeElement).toBe(trigger);
  });

  await openMenu(user);
  await user.click(screen.getByRole('button', { name: 'Close Watchlist menu' }));
  await waitFor(() => expect(document.activeElement).toBe(trigger));
});
