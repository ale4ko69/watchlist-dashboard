import { useEffect, useRef, useState } from 'react';
import { Route, Routes, useLocation } from 'react-router';
import { Members } from '../features/members/Members.jsx';
import { Overview } from '../features/overview/Overview.jsx';
import { About } from '../features/about/About.jsx';
import { NavigationDrawer } from '../shared/components/NavigationDrawer.jsx';

export function App() {
  const [overviewFilters, setOverviewFilters] = useState({ market: '', member: '', overlap: '', page: 1 });
  const [focusPath, setFocusPath] = useState(null);
  const { pathname } = useLocation();
  const content = useRef(null);

  useEffect(() => {
    if (focusPath !== pathname) return;
    const heading = content.current?.querySelector('.page-title');
    if (heading) {
      heading.tabIndex = -1;
      heading.focus();
    }
    setFocusPath(null);
  }, [focusPath, pathname]);

  return (
    <div className="watchlist-shell">
      <NavigationDrawer onNavigate={setFocusPath} />
      <main ref={content}>
        <Routes>
          <Route path="/" element={<Overview filters={overviewFilters} setFilters={setOverviewFilters} />} />
          <Route path="/members" element={<Members />} />
          <Route path="/about" element={<About />} />
          <Route path="*" element={<h2 className="page-title">Page not found</h2>} />
        </Routes>
      </main>
    </div>
  );
}
