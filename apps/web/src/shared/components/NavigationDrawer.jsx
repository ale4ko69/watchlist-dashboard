import { useCallback, useEffect, useId, useRef, useState, useSyncExternalStore } from 'react';
import { Button, Drawer } from '@heroui/react';
import { NavLink } from 'react-router';
import { Grid01 } from '@untitledui/icons/Grid01';
import { Users01 } from '@untitledui/icons/Users01';
import { InfoCircle } from '@untitledui/icons/InfoCircle';
import { BarChartSquare01 } from '@untitledui/icons/BarChartSquare01';
import { CsvIcon } from './CsvIcon.jsx';
import sampleCsv from '../../../../../docs/max-demo-five-columns.csv';

const demoCsvHref = 'data:text/csv;charset=utf-8,' + encodeURIComponent(sampleCsv);
const desktopQuery = '(min-width: 1024px)';
const routes = [
  { to: '/', label: 'Dashboard', Icon: Grid01 },
  { to: '/members', label: 'Members', Icon: Users01 },
  { to: '/about', label: 'About', Icon: InfoCircle },
];

function ToggleIcon() {
  return <span className="watchlist-menu-icon" aria-hidden="true"><span /><span /><span /></span>;
}

function SidebarBrand() {
  return (
    <span className="watchlist-brand">
      <span className="watchlist-brand-icon"><BarChartSquare01 size={20} aria-hidden="true" /></span>
      <span>Watchlist<small>Investment Watchlist</small></span>
    </span>
  );
}

function NavigationLinks({ onRouteClick }) {
  return (
    <nav aria-label="Main navigation" className="watchlist-nav">
      {routes.map(({ to, label, Icon }) => (
        <NavLink key={to} to={to} end onClick={(event) => onRouteClick(event, to)}>
          <Icon size={20} aria-hidden="true" />
          {label}
        </NavLink>
      ))}
      <a className="watchlist-demo-link" href={demoCsvHref} download="max-demo.csv">
        <CsvIcon />Download demo CSV
      </a>
    </nav>
  );
}

function subscribeToDesktop(callback) {
  const media = window.matchMedia?.(desktopQuery);
  media?.addEventListener('change', callback);
  return () => media?.removeEventListener('change', callback);
}

function isDesktopWidth() {
  return window.matchMedia?.(desktopQuery).matches ?? false;
}

export function NavigationDrawer({ onNavigate }) {
  const desktop = useSyncExternalStore(subscribeToDesktop, isDesktopWidth, () => false);
  const [isOpen, setIsOpen] = useState(false);
  const dialogId = useId();
  const desktopToggle = useRef(null);
  const pendingRouteFocus = useRef(null);
  const focusFrame = useRef();
  const handleOverlayRef = useCallback((overlay) => {
    if (!overlay && pendingRouteFocus.current) {
      const to = pendingRouteFocus.current;
      pendingRouteFocus.current = null;
      // Let the modal finish restoring trigger focus before focusing the route.
      focusFrame.current = requestAnimationFrame(() => {
        focusFrame.current = requestAnimationFrame(() => onNavigate(to));
      });
    }
  }, [onNavigate]);

  useEffect(() => () => cancelAnimationFrame(focusFrame.current), []);
  useEffect(() => {
    if (!desktop || !isOpen) return undefined;

    function handleEscape(event) {
      if (event.key === 'Escape' && !event.defaultPrevented) {
        setIsOpen(false);
        desktopToggle.current?.focus();
      }
    }

    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [desktop, isOpen]);

  function handleRouteClick(event, to) {
    if (event.defaultPrevented || event.button !== 0 ||
        event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;

    if (desktop) onNavigate(to);
    else pendingRouteFocus.current = to;
    setIsOpen(false);
  }

  if (desktop) {
    return (
      <>
        <header className="watchlist-topbar">
          <Button
            ref={desktopToggle}
            className="watchlist-menu-toggle"
            variant="ghost"
            isIconOnly
            aria-label={isOpen ? 'Close Watchlist menu' : 'Open Watchlist menu'}
            aria-controls={dialogId}
            aria-expanded={isOpen}
            onPress={() => setIsOpen((open) => !open)}
          >
            <ToggleIcon />
          </Button>
          <span className="watchlist-brand">Watchlist</span>
        </header>
        <aside className="watchlist-desktop-drawer" id={dialogId} aria-label="Watchlist navigation" inert={!isOpen}>
          <div className="watchlist-desktop-drawer-inner">
            <SidebarBrand />
            <NavigationLinks onRouteClick={handleRouteClick} />
          </div>
        </aside>
      </>
    );
  }

  return (
    <Drawer isOpen={isOpen} onOpenChange={setIsOpen}>
      <header className="watchlist-topbar">
        <Button
          className="watchlist-menu-toggle"
          variant="ghost"
          isIconOnly
          aria-label="Open Watchlist menu"
          aria-haspopup="dialog"
          aria-controls={isOpen ? dialogId : undefined}
        >
          <ToggleIcon />
        </Button>
        <span className="watchlist-brand">Watchlist</span>
      </header>

      <Drawer.Backdrop ref={handleOverlayRef} variant="opaque">
        <Drawer.Content className="watchlist-drawer-content" placement="left">
          <Drawer.Dialog className="watchlist-drawer" id={dialogId} aria-label="Watchlist navigation">
            <Drawer.Header className="watchlist-drawer-header">
              <Button
                className="watchlist-menu-toggle watchlist-menu-close"
                variant="ghost"
                isIconOnly
                autoFocus
                slot="close"
                aria-label="Close Watchlist menu"
                aria-expanded={isOpen}
              >
                <ToggleIcon />
              </Button>
              <span className="watchlist-brand">Watchlist</span>
            </Drawer.Header>

            <Drawer.Body className="watchlist-drawer-body">
              <NavigationLinks onRouteClick={handleRouteClick} />
            </Drawer.Body>
          </Drawer.Dialog>
        </Drawer.Content>
      </Drawer.Backdrop>
    </Drawer>
  );
}
