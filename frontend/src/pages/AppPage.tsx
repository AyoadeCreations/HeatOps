/**
 * AppPage.tsx
 * Manager interface shell — Sidebar + content area.
 * Nested routes: /app, /app/map, /app/schedule, /app/reports
 */

import { useEffect } from 'react';
import { useNavigate, Outlet } from 'react-router-dom';
import { HeatProvider, useHeat } from '../context/HeatContext';
import Sidebar from '../components/Sidebar';
import { getAuth, clearAuth } from './AuthPage';

// ─── MOBILE TOP BAR (md and below) ───────────────────────────────────────────

function MobileTopBar() {
  const navigate = useNavigate();
  return (
    <header className="md:hidden bg-white border-b border-slate-100 px-4 h-14 flex items-center justify-between sticky top-0 z-20">
      <div className="flex items-center gap-2">
        <div className="w-7 h-7 rounded-md bg-primary flex items-center justify-center">
          <svg width="14" height="14" viewBox="0 0 18 18" fill="none" aria-hidden="true">
            <path d="M9 2C9 2 5 6 5 10a4 4 0 008 0C13 6 9 2 9 2z" fill="white" opacity="0.9"/>
            <path d="M9 7C9 7 7 9.5 7 11a2 2 0 004 0C11 9.5 9 7 9 7z" fill="white"/>
          </svg>
        </div>
        <span className="font-bold text-slate-900 text-sm">HeatOps</span>
      </div>
      <div className="flex items-center gap-3">
        <span className="flex items-center gap-1.5 text-xs text-slate-500">
          <span className="w-1.5 h-1.5 rounded-full bg-success animate-pulse" />
          Live
        </span>
        <button
          onClick={() => { clearAuth(); navigate('/'); }}
          className="text-xs text-slate-400 hover:text-slate-700"
        >
          Sign out
        </button>
      </div>
    </header>
  );
}

// ─── MOBILE BOTTOM NAV ────────────────────────────────────────────────────────

function MobileBottomNav() {
  const navigate = useNavigate();
  const path = window.location.pathname;

  const items = [
    { path: '/app',          icon: '🔥', label: 'Dashboard' },
    { path: '/app/map',      icon: '📍', label: 'Map' },
    { path: '/app/schedule', icon: '📅', label: 'Schedule' },
    { path: '/app/reports',  icon: '📊', label: 'Reports' },
  ];

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-100 z-20 flex" aria-label="Mobile navigation">
      {items.map((item) => {
        const active = item.path === '/app' ? path === '/app' : path.startsWith(item.path);
        return (
          <button
            key={item.path}
            onClick={() => navigate(item.path)}
            className={`flex-1 flex flex-col items-center justify-center py-2 gap-0.5 text-xs font-medium transition-colors ${
              active ? 'text-primary' : 'text-slate-400'
            }`}
            aria-label={item.label}
            aria-current={active ? 'page' : undefined}
          >
            <span className="text-lg leading-none">{item.icon}</span>
            <span style={{ fontSize: '10px' }}>{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}

// ─── BOOT SCREEN ─────────────────────────────────────────────────────────────

// ─── APP SHELL ────────────────────────────────────────────────────────────────

function AppShell() {
  const { loadAll, loadingCompany, loadingForecast, loadingAnalysis, error, dataSource } = useHeat();

  useEffect(() => { loadAll(); }, [loadAll]);

  const isRefreshing = loadingCompany || loadingForecast || loadingAnalysis;

  return (
    <div className="flex min-h-dvh bg-slate-50">
      {/* Sidebar — desktop only */}
      <Sidebar />

      {/* Main area */}
      <div className="flex-1 flex flex-col min-w-0">
        <MobileTopBar />

        {/* Demo data notice — only when mock, subtle */}
        {dataSource === 'mock' && !isRefreshing && (
          <div className="bg-primary/5 border-b border-primary/10 px-4 py-1.5 flex items-center gap-2" role="status">
            <span className="w-1.5 h-1.5 rounded-full bg-primary/50 flex-shrink-0" aria-hidden="true" />
            <p className="text-xs text-primary/70">
              Demo data · Backend offline. All figures are realistic Phoenix estimates.
            </p>
          </div>
        )}

        {/* Error banner */}
        {error && (
          <div className="bg-amber-50 border-b border-amber-200 px-4 py-2" role="alert">
            <p className="text-xs text-amber-800">
              <span className="font-semibold">Notice: </span>{error}
            </p>
          </div>
        )}

        <main className="flex-1 pb-16 md:pb-0">
          <Outlet />
        </main>
      </div>

      {/* Bottom nav — mobile only */}
      <MobileBottomNav />
    </div>
  );
}

// ─── AUTH GUARD ───────────────────────────────────────────────────────────────

export default function AppPage() {
  const navigate = useNavigate();

  useEffect(() => {
    const auth = getAuth();
    if (!auth?.authed) {
      navigate('/auth', { replace: true });
    }
  }, [navigate]);

  const auth = getAuth();
  if (!auth?.authed) return null;

  return (
    <HeatProvider>
      <AppShell />
    </HeatProvider>
  );
}
