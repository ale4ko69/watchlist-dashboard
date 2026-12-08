import { cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Members } from '../../features/members/Members.jsx';
import { Overview } from '../../features/overview/Overview.jsx';
import { InstrumentDetails, InstrumentDetailsButton, useInstrumentDetails } from './InstrumentDetails.jsx';

afterEach(cleanup);

const longDescription = '<img src=x alt="unexpected image">' + 'data'.repeat(300);
const luma = {
  symbol: 'LUMA',
  name: 'Luma Analytics',
  market: 'DEMO-B',
  simulated_price_usd: 15.75,
  simulated_target_usd: 16.85,
  description: longDescription,
};
const nova = {
  symbol: 'NOVA',
  name: 'Nova Networks',
  market: 'DEMO-A',
  simulated_target_usd: 20,
  description: '  ',
};

function DetailsFixture({ showLuma = true }) {
  const { regionRef, openDetails, dialogProps } = useInstrumentDetails();
  return (
    <>
      <section ref={regionRef} aria-label="Instruments panel" tabIndex={-1}>
        {showLuma && <InstrumentDetailsButton instrument={luma} members="Anna, Max" openDetails={openDetails} />}
        <InstrumentDetailsButton instrument={nova} members="Max" openDetails={openDetails} />
      </section>
      <InstrumentDetails {...dialogProps} />
    </>
  );
}

test('opens the selected row by keyboard, contains and restores focus, and displays text safely', async () => {
  const user = userEvent.setup();
  render(<DetailsFixture />);
  const trigger = screen.getByRole('button', { name: 'View details for LUMA' });
  await user.tab();
  expect(document.activeElement).toBe(trigger);
  await user.keyboard('{Enter}');

  const dialog = await screen.findByRole('dialog', { name: 'LUMA Luma Analytics' });
  const close = within(dialog).getByRole('button', { name: 'Close', exact: true });
  expect(document.activeElement).toBe(close);
  await user.tab();
  expect(dialog.contains(document.activeElement)).toBe(true);
  expect(within(dialog).getByText(longDescription)).toBeTruthy();
  expect(within(dialog).queryByRole('img')).toBeNull();
  expect(within(dialog).getByText('Anna, Max')).toBeTruthy();
  expect(within(dialog).getByText('Demo prices')).toBeTruthy();
  expect(within(dialog).getByText('$15.75')).toBeTruthy();
  expect(within(dialog).getByText('$16.85')).toBeTruthy();

  await user.keyboard('{Escape}');
  await waitFor(() => expect(document.activeElement).toBe(trigger));

  const nextTrigger = screen.getByRole('button', { name: 'View details for NOVA' });
  await user.click(nextTrigger);
  const nextDialog = await screen.findByRole('dialog', { name: 'NOVA Nova Networks' });
  expect(within(nextDialog).getByText('Unavailable')).toBeTruthy();
  expect(within(nextDialog).getByText('$20.00')).toBeTruthy();
  expect(within(nextDialog).getByText('No description available')).toBeTruthy();
  expect(within(nextDialog).queryByText(longDescription)).toBeNull();
  await user.click(within(nextDialog).getByRole('button', { name: 'Close', exact: true }));
  await waitFor(() => expect(document.activeElement).toBe(nextTrigger));
});

test('focuses the table panel when the initiating row disappears', async () => {
  const user = userEvent.setup();
  const { rerender } = render(<DetailsFixture />);
  const panel = screen.getByRole('region', { name: 'Instruments panel' });
  await user.click(screen.getByRole('button', { name: 'View details for LUMA' }));
  await screen.findByRole('dialog');
  rerender(<DetailsFixture showLuma={false} />);
  await user.keyboard('{Escape}');
  await waitFor(() => expect(document.activeElement).toBe(panel));
});

test('both tables supply details and their own membership context', async () => {
  const user = userEvent.setup();
  global.fetch = jest.fn(async (url) => ({
    ok: true,
    json: async () => {
      if (url === '/api/members') return { members: [{ id: 'max', name: 'Max' }] };
      if (url.startsWith('/api/members/')) return { member: { name: 'Max' }, page: 1, total: 1, instruments: [luma] };
      return { page: 1, total: 1, instruments: [{ ...luma, followers: [{ name: 'Anna' }, { name: 'Max' }] }] };
    },
  }));
  const { rerender } = render(<Overview filters={{ market: '', member: '', overlap: '', page: 1 }} setFilters={jest.fn()} />);
  await user.click(await screen.findByRole('button', { name: 'View details for LUMA' }));
  const overviewDialog = await screen.findByRole('dialog');
  expect(within(overviewDialog).getByText('Anna, Max')).toBeTruthy();
  await user.keyboard('{Escape}');

  rerender(<Members />);
  await user.click(screen.getByRole('button', { name: /Select member/ }));
  await user.click(await screen.findByRole('option', { name: 'Max' }));
  await user.click(await screen.findByRole('button', { name: 'View details for LUMA' }));
  const membersDialog = await screen.findByRole('dialog', { name: 'LUMA Luma Analytics' });
  expect(within(membersDialog).getByText('Max')).toBeTruthy();
  expect(within(membersDialog).getByText(longDescription)).toBeTruthy();
});
