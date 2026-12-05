import { useState, useEffect, useCallback } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router';
import { motion, MotionConfig } from 'motion/react';
import {
  HomeIcon,
  CompanionIcon,
  EverydayIcon,
  PlayIcon,
  ProfileIcon,
  ChevronRightIcon,
  BackIcon,
  RitualIcon,
  FocusIcon,
  JournalIcon,
  SleepIcon,
  PlannerIcon,
  StatisticsIcon,
} from '@/shared/icons';
import { cn } from '@/shared/lib/cn';
import { ErrorBoundary } from '@/shared/components/ErrorBoundary';

interface NavDestination {
  to: string;
  label: string;
  end?: boolean;
  icon: typeof HomeIcon;
  subLinks?: Array<{ to: string; label: string; icon: typeof RitualIcon }>;
}

const NAV_ITEMS: NavDestination[] = [
  { to: '/', label: 'Home', end: true, icon: HomeIcon },
  { to: '/companion', label: 'Companion', icon: CompanionIcon },
  {
    to: '/everyday',
    label: 'Everyday',
    icon: EverydayIcon,
    subLinks: [
      { to: '/everyday/rituals', label: 'Rituals', icon: RitualIcon },
      { to: '/everyday/focus', label: 'Focus', icon: FocusIcon },
      { to: '/everyday/journal', label: 'Journal', icon: JournalIcon },
      { to: '/everyday/sleep', label: 'Sleep', icon: SleepIcon },
      { to: '/everyday/planner', label: 'Planner', icon: PlannerIcon },
      { to: '/everyday/statistics', label: 'Statistics', icon: StatisticsIcon },
    ],
  },
  { to: '/play', label: 'Play', icon: PlayIcon },
  { to: '/profile', label: 'Profile', icon: ProfileIcon },
];

/** Responsive application shell: mobile bottom navigation (<1024px) and collapsible desktop sidebar (>=1024px). */
export function AppLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const isReadingSurface = location.pathname.startsWith('/everyday/journal');
  const isFullFocusOrGame =
    location.pathname.startsWith('/play/') ||
    location.search.includes('fullscreen=1');

  const handleGlobalKeyDown = useCallback(
    (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const isInput =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.tagName === 'SELECT' ||
        target?.isContentEditable;
      if (isInput || event.metaKey || event.ctrlKey || event.altKey) {
        return;
      }

      if (event.key === '?') {
        event.preventDefault();
        setShortcutsOpen((prev) => !prev);
      } else if (event.key === 'Escape' && shortcutsOpen) {
        setShortcutsOpen(false);
      } else if (event.key.toLowerCase() === 'f') {
        event.preventDefault();
        void navigate('/everyday/focus');
      } else if (event.key.toLowerCase() === 'g' && event.shiftKey) {
        event.preventDefault();
        void navigate('/play');
      }
    },
    [navigate, shortcutsOpen],
  );

  useEffect(() => {
    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => {
      window.removeEventListener('keydown', handleGlobalKeyDown);
    };
  }, [handleGlobalKeyDown]);

  return (
    <MotionConfig reducedMotion="user">
    <div className="auri-shell">
      <a href="#main-content" className="auri-sr-only">
        Skip to content
      </a>

      {/* Desktop Collapsible Sidebar */}
      <aside
        aria-label="Primary navigation"
        className={cn('auri-sidebar', collapsed && 'auri-sidebar--collapsed')}
      >
        <div>
          <div className="auri-sidebar__brand">
            {collapsed ? (
              <img
                src="/assets/shared/auri-mark.svg"
                alt="AURI"
                width={32}
                height={32}
              />
            ) : (
              <img
                src="/assets/shared/auri-wordmark.svg"
                alt="AURI"
                width={112}
                height={28}
              />
            )}
            <button
              type="button"
              className="auri-icon-btn"
              onClick={() => {
                setCollapsed((prev) => !prev);
              }}
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              aria-expanded={!collapsed}
            >
              {collapsed ? <ChevronRightIcon size={18} /> : <BackIcon size={18} />}
            </button>
          </div>

          <nav className="auri-sidebar__nav">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isParentActive = item.end
                ? location.pathname === item.to
                : location.pathname.startsWith(item.to);
              return (
                <div key={item.to}>
                  <NavLink
                    to={item.to}
                    end={Boolean(item.end)}
                    className="auri-sidebar__link"
                    {...(collapsed ? { title: item.label } : {})}
                  >
                    {({ isActive }) => (
                      <>
                        <Icon active={isActive} size={20} />
                        {!collapsed && <span>{item.label}</span>}
                      </>
                    )}
                  </NavLink>
                  {!collapsed && item.subLinks && isParentActive ? (
                    <div className="auri-sidebar__subnav">
                      {item.subLinks.map((sub) => {
                        const SubIcon = sub.icon;
                        return (
                          <NavLink
                            key={sub.to}
                            to={sub.to}
                            className="auri-sidebar__sublink"
                          >
                            <span
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '8px',
                              }}
                            >
                              <SubIcon size={15} />
                              <span>{sub.label}</span>
                            </span>
                          </NavLink>
                        );
                      })}
                    </div>
                  ) : null}
                </div>
              );
            })}
          </nav>
        </div>

        <div className="auri-sidebar__footer">
          {!collapsed ? (
            <button
              type="button"
              className="auri-btn auri-btn-secondary"
              onClick={() => {
                setShortcutsOpen((prev) => !prev);
              }}
            >
              Keyboard shortcuts (?)
            </button>
          ) : null}
        </div>
      </aside>

      {/* Main Content */}
      <main id="main-content" className="auri-main">
        <div
          className={cn(
            'auri-main-inner',
            isReadingSurface && 'auri-main-inner--reading',
          )}
        >
          {shortcutsOpen ? (
            <section
              aria-label="Keyboard shortcuts"
              className="auri-surface"
              style={{
                padding: 'var(--space-4)',
                marginBottom: 'var(--space-6)',
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 'var(--space-4)',
              }}
            >
              <div>
                <h2 className="auri-heading-md">Keyboard shortcuts</h2>
                <p className="auri-text-muted" style={{ margin: '4px 0 0' }}>
                  Press <kbd>F</kbd> for Focus, <kbd>Shift</kbd>+<kbd>G</kbd> for Play,{' '}
                  <kbd>?</kbd> to toggle this list.
                </p>
              </div>
              <button
                type="button"
                className="auri-btn auri-btn-secondary"
                onClick={() => {
                  setShortcutsOpen(false);
                }}
              >
                Close
              </button>
            </section>
          ) : null}

          <ErrorBoundary>
            <Outlet />
          </ErrorBoundary>
        </div>
      </main>

      {/* Mobile & Tablet Bottom Navigation */}
      {!isFullFocusOrGame ? (
        <nav className="auri-bottom-nav" aria-label="Bottom navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={Boolean(item.end)}
                className="auri-bottom-nav__link"
              >
                {({ isActive }) => (
                  <>
                    {isActive ? (
                      <motion.span
                        layoutId="auri-bottom-nav-indicator"
                        className="auri-bottom-nav__indicator"
                        transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                      />
                    ) : null}
                    <Icon active={isActive} size={22} />
                    <span>{item.label}</span>
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>
      ) : null}
    </div>
    </MotionConfig>
  );
}
