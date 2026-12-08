import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { About } from './About.jsx';

afterEach(cleanup);

test('explains the demo and links to its screens', () => {
  render(<MemoryRouter><About /></MemoryRouter>);
  expect(screen.getByRole('heading', { name: 'About this dashboard' })).toBeTruthy();
  expect(screen.getByText(/members, instruments and markets shown here are fictional/i)).toBeTruthy();
  expect(screen.getByRole('link', { name: 'Members' }).getAttribute('href')).toBe('/members');
  expect(screen.getByRole('link', { name: 'Overview' }).getAttribute('href')).toBe('/');
});
