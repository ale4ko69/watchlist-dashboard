import { NavLink, Route, Routes } from 'react-router';
import { useState } from 'react';
import { Members } from '../features/members/Members.jsx';
import { Overview } from '../features/overview/Overview.jsx';
import { About } from '../features/about/About.jsx';

export function App() {
  const [overviewFilters, setOverviewFilters] = useState({ market: '', member: '', overlap: '', page: 1 });
  return (
    <div className="shell">
      <header>
        <h1>Watchlist Dashboard</h1>
        <nav aria-label="Main navigation">
          <NavLink to="/" end>Overview</NavLink>
          <NavLink to="/members">Members</NavLink>
          <NavLink to="/about">About</NavLink>
          <a href={'data:text/csv;charset=utf-8,' + encodeURIComponent(['symbol', 'LUMA', ...Array.from({ length: 28 }, (_, index) => index === 0 ? 'NOVA' : `DEMO${String(index).padStart(2, '0')}`), ...Array.from({ length: 13 }, (_, index) => `DEMO${String(index + 41).padStart(2, '0')}`)].join('\n'))} download="max-demo.csv">Download demo CSV</a>
        </nav>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<Overview filters={overviewFilters} setFilters={setOverviewFilters} />} />
          <Route path="/members" element={<Members />} />
          <Route path="/about" element={<About />} />
          <Route path="*" element={<h2>Page not found</h2>} />
        </Routes>
      </main>
    </div>
  );
}
