/**
 * Sidebar.tsx
 * Left sidebar navigation for the Manager interface.
 * Inspired by NGIJIK / Oripio references:
 *   - Narrow icon-only on mobile/collapsed
 *   - Expands to icon + label on md+
 *   - Orange active pill indicator
 *   - User avatar + sign out at bottom
 */

import { NavLink, useNavigate } from 'react-router-dom';
import { getAuth, clearAuth } from '../pages/AuthPage';

interface NavItem {
  path: string;
  icon: string;
  label: string;
  ariaLabel: string;
}

const NAV_ITEMS: NavItem[] = [
  { path: '/app',          icon: '🔥', label: 'Dashboard',  ariaLabel: 'Dashboard' },
  { path: '/app/map',      icon: '📍', label: 'Sites Map',  ariaLabel: 'Sites map' },
  { path: '/app/schedule', icon: '📅', label: 'Schedule',   ariaLabel: 'Schedule' },
  { path: '/app/reports',  icon: '📊', label: 'Reports',    ariaLabel: 'Reports' },
];

export default function Sidebar() {
  const navigate = useNavigate();
  const auth = getAuth();

  function handleSignOut() {
    clearAuth();
    navigate('/');
  }

  return (
    <aside
      className="
        hidden md:flex flex-col
        w-14 lg:w-52
        bg-white border-r border-slate-100
        min-h-screen sticky top-0 z-20
        transition-all duration-200
      "
      aria-label="Main navigation"
    >
      {/* Logo */}
      <div className="h-16 flex items-center justify-center lg:justify-start lg:px-4 border-b border-slate-100 flex-shrink-0">
        <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center flex-shrink-0">
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
            <path d="M9 2C9 2 5 6 5 10a4 4 0 008 0C13 6 9 2 9 2z" fill="white" opacity="0.9"/>
            <path d="M9 7C9 7 7 9.5 7 11a2 2 0 004 0C11 9.5 9 7 9 7z" fill="white"/>
          </svg>
        </div>
        <span className="hidden lg:block ml-2.5 font-bold text-slate-900 text-sm">HeatOps</span>
      </div>

      {/* Nav items */}
      <nav className="flex-1 py-4 space-y-1 px-2" aria-label="Sidebar navigation">
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === '/app'}
            aria-label={item.ariaLabel}
            className={({ isActive }) => `
              relative flex items-center gap-3 px-2 py-2.5 rounded-lg transition-all duration-150 group
              ${isActive
                ? 'bg-primary/10 text-primary font-semibold'
                : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'
              }
            `}
          >
            {({ isActive }) => (
              <>
                {/* Active indicator pill */}
                {isActive && (
                  <span
                    className="absolute left-0 w-1 h-6 bg-primary rounded-r-full"
                    aria-hidden="true"
                  />
                )}
                <span className="text-lg leading-none flex-shrink-0" aria-hidden="true">
                  {item.icon}
                </span>
                <span className="hidden lg:block text-sm truncate">{item.label}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Bottom — user + sign out */}
      <div className="border-t border-slate-100 p-2 space-y-1 flex-shrink-0">
        {/* Settings */}
        <NavLink
          to="/app/settings"
          aria-label="Settings"
          className="flex items-center gap-3 px-2 py-2.5 rounded-lg text-slate-400 hover:bg-slate-50 hover:text-slate-700 transition-all"
        >
          <span className="text-lg leading-none flex-shrink-0" aria-hidden="true">⚙️</span>
          <span className="hidden lg:block text-sm">Settings</span>
        </NavLink>

        {/* User chip */}
        <div className="flex items-center gap-2 px-2 py-2">
          <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold text-primary flex-shrink-0">
            {auth?.name?.charAt(0).toUpperCase() ?? 'M'}
          </div>
          <div className="hidden lg:block min-w-0">
            <p className="text-xs font-semibold text-slate-800 truncate">{auth?.name ?? 'Manager'}</p>
            <p className="text-xs text-slate-400 truncate">Site Manager</p>
          </div>
        </div>

        {/* Sign out */}
        <button
          onClick={handleSignOut}
          className="w-full flex items-center gap-3 px-2 py-2 rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-500 transition-all text-left"
          aria-label="Sign out"
        >
          <span className="text-lg leading-none flex-shrink-0" aria-hidden="true">↩</span>
          <span className="hidden lg:block text-sm">Sign out</span>
        </button>
      </div>
    </aside>
  );
}
