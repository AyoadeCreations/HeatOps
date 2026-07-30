/**
 * AuthPage.tsx
 * Signup / Login for two user types: Manager and Worker.
 * Uses localStorage for demo auth (no real backend auth needed for hackathon).
 */

import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';

type UserType = 'manager' | 'worker';
type Mode = 'login' | 'signup';

// ─── DEMO AUTH ────────────────────────────────────────────────────────────────

function saveAuth(userType: UserType, name: string) {
  localStorage.setItem('heatops_user', JSON.stringify({ userType, name, authed: true }));
}

export function getAuth(): { userType: UserType; name: string; authed: boolean } | null {
  try {
    const raw = localStorage.getItem('heatops_user');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function clearAuth() {
  localStorage.removeItem('heatops_user');
}

// ─── USER TYPE CARD ───────────────────────────────────────────────────────────

function UserTypeCard({
  type,
  active,
  onClick,
}: {
  type: UserType;
  active: boolean;
  onClick: () => void;
}) {
  const config = {
    manager: {
      icon: '🏗️',
      label: 'Site Manager',
      desc: 'Full dashboard access — costs, recommendations, all 3 sites',
      color: 'border-primary bg-primary/5',
      badge: 'bg-primary/10 text-primary',
    },
    worker: {
      icon: '👷',
      label: 'Field Worker',
      desc: 'Daily safe-hours briefing and personal heat alerts',
      color: 'border-success bg-success/5',
      badge: 'bg-success/10 text-success',
    },
  };

  const c = config[type];

  return (
    <button
      onClick={onClick}
      className={`w-full text-left rounded-xl border-2 p-4 transition-all ${
        active ? c.color + ' shadow-sm' : 'border-slate-200 bg-white hover:border-slate-300'
      }`}
      aria-pressed={active}
    >
      <div className="flex items-start gap-3">
        <span className="text-2xl flex-shrink-0" aria-hidden="true">{c.icon}</span>
        <div>
          <div className="flex items-center gap-2">
            <p className="font-semibold text-slate-900 text-sm">{c.label}</p>
            {active && (
              <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${c.badge}`}>
                Selected
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">{c.desc}</p>
        </div>
      </div>
    </button>
  );
}

// ─── MAIN AUTH PAGE ───────────────────────────────────────────────────────────

export default function AuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<Mode>('login');
  const [userType, setUserType] = useState<UserType>('manager');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');

    // Basic validation
    if (mode === 'signup' && !name.trim()) {
      setError('Please enter your name.');
      return;
    }
    if (!email.trim()) {
      setError('Please enter your email.');
      return;
    }
    if (password.length < 4) {
      setError('Password must be at least 4 characters.');
      return;
    }

    setLoading(true);

    // Simulate async (demo — no real API call)
    setTimeout(() => {
      const displayName = mode === 'signup' ? name.trim() : email.split('@')[0];
      saveAuth(userType, displayName);
      setLoading(false);
      // Route by user type
      navigate(userType === 'worker' ? '/worker' : '/app');
    }, 600);
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">

      {/* Top bar */}
      <div className="bg-white border-b border-slate-100 px-4 py-3 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2" aria-label="Back to HeatOps home">
          <div className="w-7 h-7 rounded-lg bg-primary flex items-center justify-center">
            <svg width="14" height="14" viewBox="0 0 18 18" fill="none" aria-hidden="true">
              <path d="M9 2C9 2 5 6 5 10a4 4 0 008 0C13 6 9 2 9 2z" fill="white" opacity="0.9"/>
              <path d="M9 7C9 7 7 9.5 7 11a2 2 0 004 0C11 9.5 9 7 9 7z" fill="white"/>
            </svg>
          </div>
          <span className="font-bold text-slate-900 text-sm">HeatOps</span>
        </Link>
        <p className="text-xs text-slate-400">Secure · Demo environment</p>
      </div>

      {/* Card */}
      <div className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          <div className="bg-white rounded-2xl shadow-elevated border border-slate-100 overflow-hidden">

            {/* Header */}
            <div
              className="px-8 py-8 text-center"
              style={{ background: 'linear-gradient(135deg, #0043A3 0%, #2e9ef4 100%)' }}
            >
              <h1 className="text-2xl font-bold text-white">
                {mode === 'login' ? 'Welcome back' : 'Get started'}
              </h1>
              <p className="text-white/70 text-sm mt-1">
                {mode === 'login'
                  ? 'Sign in to your HeatOps account'
                  : 'Create your HeatOps account'}
              </p>
            </div>

            <div className="px-8 py-8 space-y-6">

              {/* Mode toggle */}
              <div className="flex rounded-xl bg-slate-100 p-1 gap-1">
                {(['login', 'signup'] as Mode[]).map((m) => (
                  <button
                    key={m}
                    onClick={() => { setMode(m); setError(''); }}
                    className={`flex-1 py-2 rounded-lg text-sm font-semibold transition-all ${
                      mode === m
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-500 hover:text-slate-700'
                    }`}
                  >
                    {m === 'login' ? 'Sign In' : 'Sign Up'}
                  </button>
                ))}
              </div>

              {/* User type selector */}
              <div className="space-y-2">
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                  I am a…
                </p>
                <div className="space-y-2">
                  <UserTypeCard
                    type="manager"
                    active={userType === 'manager'}
                    onClick={() => setUserType('manager')}
                  />
                  <UserTypeCard
                    type="worker"
                    active={userType === 'worker'}
                    onClick={() => setUserType('worker')}
                  />
                </div>
              </div>

              {/* Form */}
              <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                {mode === 'signup' && (
                  <div>
                    <label htmlFor="name" className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Full Name
                    </label>
                    <input
                      id="name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="John Smith"
                      className="w-full border border-slate-200 rounded-lg px-3 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition"
                      autoComplete="name"
                    />
                  </div>
                )}

                <div>
                  <label htmlFor="email" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Email Address
                  </label>
                  <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@company.com"
                    className="w-full border border-slate-200 rounded-lg px-3 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition"
                    autoComplete="email"
                  />
                </div>

                <div>
                  <label htmlFor="password" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Password
                  </label>
                  <input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={mode === 'signup' ? 'Create a password' : 'Your password'}
                    className="w-full border border-slate-200 rounded-lg px-3 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition"
                    autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                  />
                </div>

                {/* Error */}
                {error && (
                  <p className="text-xs text-heat-critical font-medium bg-heat-critical/5 border border-heat-critical/20 rounded-lg px-3 py-2" role="alert">
                    {error}
                  </p>
                )}

                {/* Submit */}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-primary hover:bg-primary-600 text-white font-bold py-3 rounded-xl text-sm transition-all disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                  ) : mode === 'login' ? (
                    'Sign In to Dashboard'
                  ) : (
                    'Create Account'
                  )}
                </button>

                {/* Demo shortcut */}
                <button
                  type="button"
                  onClick={() => {
                    saveAuth(userType, userType === 'manager' ? 'Demo Manager' : 'Demo Worker');
                    navigate(userType === 'worker' ? '/worker' : '/app');
                  }}
                  className="w-full text-xs text-slate-400 hover:text-slate-600 py-1 transition-colors"
                >
                  Skip — enter as demo {userType} →
                </button>
              </form>
            </div>
          </div>

          {/* Back link */}
          <p className="text-center text-xs text-slate-400 mt-4">
            <Link to="/" className="hover:text-slate-600 transition-colors">
              ← Back to HeatOps home
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
