/**
 * App.tsx — React Router wiring
 *
 * /              → LandingPage
 * /auth          → AuthPage (login/signup, manager or worker)
 * /app           → AppPage shell (manager, auth guarded)
 *   /app         → Dashboard (index)
 *   /app/map     → MapScreen
 *   /app/schedule→ ScheduleScreen
 *   /app/reports → ReportsScreen (stub)
 * /worker        → WorkerPage (worker, auth guarded, dark mode)
 * *              → redirect to /
 */

import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import AuthPage from './pages/AuthPage';
import AppPage from './pages/AppPage';
import WorkerPage from './pages/WorkerPage';
import Dashboard from './components/Dashboard';
import MapScreen from './pages/MapScreen';
import ScheduleScreen from './pages/ScheduleScreen';
import { getAuth } from './pages/AuthPage';

// Simple stub for unbuilt screens
function ComingSoon({ title }: { title: string }) {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center space-y-3">
      <p className="text-4xl" aria-hidden="true">🚧</p>
      <h2 className="text-display-sm text-slate-900">{title}</h2>
      <p className="text-slate-500 text-sm">Coming soon — post-hackathon roadmap.</p>
    </div>
  );
}

// Auth-aware redirect: sends user to right interface based on userType
function AuthRedirect() {
  const auth = getAuth();
  if (!auth?.authed) return <Navigate to="/auth" replace />;
  return auth.userType === 'worker'
    ? <Navigate to="/worker" replace />
    : <Navigate to="/app" replace />;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/auth" element={<AuthPage />} />

        {/* Auto-redirect after auth based on user type */}
        <Route path="/redirect" element={<AuthRedirect />} />

        {/* Manager interface — nested routes inside AppPage (has Sidebar + Outlet) */}
        <Route path="/app" element={<AppPage />}>
          <Route index element={<Dashboard />} />
          <Route path="map" element={<MapScreen />} />
          <Route path="schedule" element={<ScheduleScreen />} />
          <Route path="reports" element={<ComingSoon title="Weekly Reports" />} />
          <Route path="settings" element={<ComingSoon title="Settings" />} />
        </Route>

        {/* Worker interface — standalone dark page */}
        <Route path="/worker" element={<WorkerPage />} />

        {/* Catch-all */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
