/**
 * LandingPage.tsx — fully responsive (mobile-first)
 * Breakpoints: default (≥0), sm (≥640), md (≥768), lg (≥1024), xl (≥1280)
 */

import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';

// ─── LOGO BAR ─────────────────────────────────────────────────────────────────

const PARTNERS = [
  'Turner Construction', 'Bechtel', 'Skanska', 'AECOM',
  'Jacobs', 'Fluor Corp', 'Kiewit', 'PCL Construction',
];

function LogoBar() {
  const items = [...PARTNERS, ...PARTNERS, ...PARTNERS];
  return (
    <div className="bg-white border-y border-slate-100 py-4 overflow-hidden">
      <div
        className="flex items-center gap-10 whitespace-nowrap will-change-transform"
        style={{ animation: 'marquee 35s linear infinite' }}
      >
        {items.map((name, i) => (
          <span
            key={i}
            className="text-slate-400 font-semibold text-sm tracking-wide flex-shrink-0 touch-auto"
          >
            {name}
          </span>
        ))}
      </div>
    </div>
  );
}

// ─── FLOATING CARDS ───────────────────────────────────────────────────────────
// On mobile: 3 stacked horizontal cards. On sm+: the full angled layout.

function FloatingCards() {
  return (
    <>
      {/* Mobile: simple 3-card stack */}
      <div className="sm:hidden w-full max-w-sm mx-auto mt-8 px-4 space-y-3" aria-hidden="true">
        <div className="bg-slate-900 rounded-xl p-4 flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-400">With HeatOps</p>
            <p className="text-2xl font-bold text-[#c8f135]">↓ $3,864</p>
            <p className="text-xs text-slate-400 mt-0.5">saved today</p>
          </div>
          <div className="text-3xl">🔥</div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-white rounded-xl p-3">
            <p className="text-xs text-slate-500">Heat Exposure</p>
            <p className="text-lg font-bold text-heat-critical">$5,001</p>
            <p className="text-xs text-slate-400">current plan</p>
          </div>
          <div className="bg-[#c8f135] rounded-xl p-3">
            <p className="text-xs font-semibold text-slate-700">Workers Safe</p>
            <p className="text-lg font-bold text-slate-900">120</p>
            <p className="text-xs text-slate-700">3 sites</p>
          </div>
        </div>
      </div>

      {/* Desktop: angled floating cards */}
      <div className="hidden sm:block relative w-full max-w-3xl mx-auto h-52 mt-10" aria-hidden="true">
        {/* Card 1 — cost metric */}
        <div className="absolute left-0 top-6 w-36 bg-white rounded-xl shadow-elevated p-3 rotate-[-8deg] hover:rotate-[-4deg] transition-transform duration-300">
          <p className="text-xs text-slate-500 font-medium">Heat Exposure</p>
          <p className="text-xl font-bold text-heat-critical mt-0.5">$5,001</p>
          <p className="text-xs text-slate-400 mt-1">current plan</p>
        </div>

        {/* Card 2 — savings (center, darkest) */}
        <div className="absolute left-1/2 -translate-x-1/2 top-0 w-52 bg-slate-900 rounded-xl shadow-elevated p-4 z-10">
          <p className="text-xs text-slate-400 font-medium">With HeatOps</p>
          <p className="text-2xl font-bold text-[#c8f135] mt-1">↓ $3,864</p>
          <p className="text-xs text-slate-400 mt-1">saved by rescheduling</p>
          <div className="flex gap-1 mt-2">
            {[1,2,3,4,5].map(i => (
              <div key={i} className="h-1 flex-1 rounded-full bg-[#c8f135] opacity-80" />
            ))}
          </div>
        </div>

        {/* Card 3 — risk */}
        <div className="absolute right-0 top-8 w-36 bg-white rounded-xl shadow-elevated p-3 rotate-[7deg] hover:rotate-[3deg] transition-transform duration-300">
          <p className="text-xs text-slate-500 font-medium">Site A</p>
          <div className="flex items-center gap-1.5 mt-1">
            <span className="w-2 h-2 rounded-full bg-heat-extreme animate-pulse" />
            <span className="text-xs font-bold text-heat-extreme">EXTREME</span>
          </div>
          <p className="text-xs text-slate-400 mt-1">33.9°C WBGT · 5h</p>
        </div>

        {/* Card 4 — recommendation */}
        <div className="absolute left-8 bottom-0 w-44 bg-white rounded-xl shadow-elevated p-3 rotate-[-3deg]">
          <p className="text-xs font-semibold text-slate-700">AI Recommendation</p>
          <p className="text-xs text-slate-500 mt-1 leading-relaxed">Move concrete pour to 6am–9am</p>
          <p className="text-xs font-bold text-success mt-1">Saves $3,129 ↓</p>
        </div>

        {/* Card 5 — workers */}
        <div className="absolute right-6 bottom-2 w-32 bg-[#c8f135] rounded-xl shadow-elevated p-3 rotate-[4deg]">
          <p className="text-xs font-semibold text-slate-800">Workers Safe</p>
          <p className="text-2xl font-bold text-slate-900 mt-0.5">120</p>
          <p className="text-xs text-slate-700">3 sites · Phoenix</p>
        </div>
      </div>
    </>
  );
}

// ─── STATS BENTO ──────────────────────────────────────────────────────────────

function StatsBento() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">

      {/* Dark hero card — full width on mobile, spans 2 rows on lg */}
      <div className="sm:col-span-2 lg:col-span-1 lg:row-span-2 bg-slate-900 rounded-2xl p-6 flex flex-col justify-between min-h-[160px] lg:min-h-[220px]">
        <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center">
          <svg width="20" height="20" viewBox="0 0 18 18" fill="none">
            <path d="M9 2C9 2 5 6 5 10a4 4 0 008 0C13 6 9 2 9 2z" fill="#4D94FF" opacity="0.9"/>
            <path d="M9 7C9 7 7 9.5 7 11a2 2 0 004 0C11 9.5 9 7 9 7z" fill="#4D94FF"/>
          </svg>
        </div>
        <div>
          <p className="text-4xl font-bold text-white">120+</p>
          <p className="text-sm text-slate-400 mt-1">Workers protected per site per day</p>
        </div>
      </div>

      {/* Savings */}
      <div className="bg-[#c8f135] rounded-2xl p-5 flex flex-col justify-between min-h-[100px]">
        <p className="text-xs font-semibold text-slate-700 uppercase tracking-wide">Avg daily savings</p>
        <p className="text-3xl font-bold text-slate-900">$3.8k</p>
      </div>

      {/* Testimonial — full width on mobile */}
      <div className="sm:col-span-2 lg:col-span-2 bg-white rounded-2xl p-5 border border-slate-100 shadow-card">
        <div className="flex gap-2 mb-3">
          {['JT','MR','AS'].map(init => (
            <div key={init} className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold text-primary">{init}</div>
          ))}
        </div>
        <p className="text-sm text-slate-700 leading-relaxed italic">
          "HeatOps completely changed how we plan our summer schedule. The AI catches what we miss — every single day."
        </p>
        <p className="text-xs text-slate-400 mt-2 font-medium">— Site Manager, Acme Construction</p>
      </div>

      {/* Data points */}
      <div className="bg-[#c8f135] rounded-2xl p-5 flex flex-col justify-between min-h-[100px]">
        <p className="text-xs font-semibold text-slate-700 uppercase tracking-wide">Data points / day</p>
        <p className="text-3xl font-bold text-slate-900">520k+</p>
      </div>

      {/* Risk reduction */}
      <div className="bg-slate-900 rounded-2xl p-5 flex flex-col justify-between min-h-[100px]">
        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Risk reduction</p>
        <p className="text-3xl font-bold text-white">77%</p>
      </div>
    </div>
  );
}

// ─── FEATURES ─────────────────────────────────────────────────────────────────

const FEATURES = [
  { icon: '🌡️', title: 'Hyperlocal Forecast', desc: 'WBGT per site, per hour — not city-level weather.' },
  { icon: '🧠', title: 'AI Optimizer',         desc: 'Detects task/heat collisions. Proposes safer windows.' },
  { icon: '💰', title: 'Dollar Risk',           desc: 'Every rec shows exact cost saved, not abstract scores.' },
  { icon: '👷', title: 'Two-role Access',        desc: 'Managers get decisions. Workers get safe-hours briefs.' },
];

function Features() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {FEATURES.map((f) => (
        <div key={f.title} className="bg-white rounded-2xl border border-slate-100 shadow-card p-5 space-y-3 hover:shadow-panel transition-shadow">
          <span className="text-3xl" aria-hidden="true">{f.icon}</span>
          <h3 className="font-semibold text-slate-900 text-sm">{f.title}</h3>
          <p className="text-sm text-slate-500 leading-relaxed">{f.desc}</p>
        </div>
      ))}
    </div>
  );
}

// ─── MAIN COMPONENT ───────────────────────────────────────────────────────────

export default function LandingPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-white overflow-x-hidden">
      <Navbar />

      {/* ── HERO ─────────────────────────────────────────────────────────── */}
      <section
        className="relative min-h-[85vh] sm:min-h-[90vh] flex flex-col items-center justify-center text-center overflow-hidden pt-16"
        style={{ background: 'linear-gradient(180deg, #1a6fd4 0%, #2e9ef4 40%, #7ecef7 75%, #e8f4fd 100%)' }}
        aria-label="Hero section"
      >
        {/* Cloud overlay */}
        <div
          className="absolute inset-0 opacity-20 pointer-events-none"
          style={{ backgroundImage: 'radial-gradient(ellipse 80% 40% at 50% 60%, white 0%, transparent 70%)' }}
          aria-hidden="true"
        />

        <div className="relative z-10 w-full max-w-3xl mx-auto px-4 sm:px-6 space-y-5">
          {/* Eyebrow */}
          <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm text-white text-xs font-semibold px-3 py-1.5 rounded-full border border-white/30 touch-auto">
            <span className="w-1.5 h-1.5 rounded-full bg-[#c8f135] animate-pulse" />
            AI-Powered Heat Operations
          </div>

          {/* Headline — scales from 36px → 60px */}
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight tracking-tight">
            <span className="text-white">Protect workers.</span>
            <br />
            <span className="text-[#c8f135]">Cut heat costs.</span>
          </h1>

          {/* Subheadline */}
          <p className="text-base sm:text-lg text-white/80 max-w-xl mx-auto leading-relaxed">
            HeatOps turns tomorrow's heat forecast into today's operating decisions —
            automatically rescheduling high-risk tasks to save lives and dollars.
          </p>

          {/* CTAs — stack on mobile, row on sm+ */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
            <button
              onClick={() => navigate('/auth')}
              className="w-full sm:w-auto flex items-center justify-center gap-2 bg-[#c8f135] hover:bg-[#b8e020] active:bg-[#a8d010] text-slate-900 font-bold px-6 py-3.5 rounded-full text-sm transition-all shadow-lg"
            >
              Get Started
              <span className="w-6 h-6 rounded-full bg-slate-900 flex items-center justify-center flex-shrink-0 touch-auto">
                <svg width="11" height="11" viewBox="0 0 10 10" fill="none" aria-hidden="true">
                  <path d="M2 8L8 2M8 2H4M8 2V6" stroke="white" strokeWidth="1.5" strokeLinecap="round"/>
                </svg>
              </span>
            </button>
            <a
              href="#how-it-works"
              className="w-full sm:w-auto text-center text-white font-semibold text-sm px-6 py-3.5 rounded-full border border-white/40 hover:bg-white/10 active:bg-white/20 transition-all"
            >
              View Demo
            </a>
          </div>

          {/* Social proof */}
          <p className="text-white/60 text-xs pt-1">
            ★★★★★ &nbsp; Rated 4.9/5 by 200+ construction managers
          </p>
        </div>

        <FloatingCards />
      </section>

      {/* ── LOGO BAR ─────────────────────────────────────────────────────── */}
      <LogoBar />

      {/* ── ABOUT + STATS ────────────────────────────────────────────────── */}
      <section id="about" className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 space-y-12 sm:space-y-16">
        <div className="text-center space-y-4 max-w-2xl mx-auto">
          <p className="text-xs font-semibold text-primary uppercase tracking-widest">· About HeatOps</p>
          <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 leading-tight">
            The heat operations platform built for{' '}
            <span className="inline-flex items-center gap-1 align-middle">
              <span className="w-7 h-7 rounded-full bg-primary inline-flex items-center justify-center touch-auto">
                <svg width="14" height="14" viewBox="0 0 18 18" fill="none" aria-hidden="true">
                  <path d="M9 2C9 2 5 6 5 10a4 4 0 008 0C13 6 9 2 9 2z" fill="white"/>
                </svg>
              </span>
              smarter
            </span>{' '}
            and{' '}
            <span className="inline-flex items-center gap-1 align-middle">
              <span className="w-7 h-7 rounded-full bg-[#c8f135] inline-flex items-center justify-center text-slate-900 font-bold text-xs touch-auto">$</span>
              safer
            </span>{' '}
            jobsites
          </h2>
          <p className="text-slate-500 text-base leading-relaxed">
            Construction heat exposure costs the industry billions annually. HeatOps quantifies
            the exact dollar risk at every site, every hour — and tells you exactly what to do about it.
          </p>
        </div>
        <StatsBento />
      </section>

      {/* ── HOW IT WORKS ─────────────────────────────────────────────────── */}
      <section id="how-it-works" className="bg-slate-50 py-16 sm:py-24">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 sm:space-y-12">
          <div className="text-center space-y-3">
            <p className="text-xs font-semibold text-primary uppercase tracking-widest">· How it Works</p>
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900">Forecast → Detect → Decide → Act</h2>
            <p className="text-slate-500 max-w-xl mx-auto text-sm sm:text-base">
              Four steps. Fully automated. Every morning before your crew arrives.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { step: '01', title: 'Forecast', desc: 'Hyperlocal WBGT per site, per hour from FortyGuard.' },
              { step: '02', title: 'Detect',   desc: 'Flag tasks scheduled during dangerous heat windows (≥31°C).' },
              { step: '03', title: 'Quantify', desc: 'Exact dollar exposure via ISO 7933 productivity curves.' },
              { step: '04', title: 'Act',      desc: 'AI proposes reschedules. Manager approves in one click.' },
            ].map((s) => (
              <div key={s.step} className="bg-white rounded-2xl p-5 border border-slate-100 shadow-card space-y-3">
                <span className="inline-block text-xs font-bold text-primary bg-primary/10 px-2 py-0.5 rounded-full touch-auto">{s.step}</span>
                <h3 className="font-bold text-slate-900">{s.title}</h3>
                <p className="text-sm text-slate-500 leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FEATURES ─────────────────────────────────────────────────────── */}
      <section id="product" className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 space-y-10 sm:space-y-12">
        <div className="text-center space-y-3">
          <p className="text-xs font-semibold text-primary uppercase tracking-widest">· Features</p>
          <h2 className="text-3xl sm:text-4xl font-bold text-slate-900">
            Built for construction.<br className="hidden sm:block" /> Designed for decisions.
          </h2>
        </div>
        <Features />
      </section>

      {/* ── CTA SECTION ──────────────────────────────────────────────────── */}
      <section
        className="relative overflow-hidden py-16 sm:py-24 text-center px-4"
        style={{ background: 'linear-gradient(135deg, #0043A3 0%, #1a6fd4 50%, #2e9ef4 100%)' }}
      >
        <div className="relative z-10 max-w-2xl mx-auto space-y-6">
          <h2 className="text-3xl sm:text-4xl font-bold text-white leading-tight">
            Ready to protect your crew<br className="hidden sm:block" /> and your bottom line?
          </h2>
          <p className="text-white/70 text-sm sm:text-base">
            Set up takes 2 minutes. No credit card required for the demo.
          </p>
          <button
            onClick={() => navigate('/auth')}
            className="inline-flex items-center gap-2 bg-[#c8f135] hover:bg-[#b8e020] active:bg-[#a8d010] text-slate-900 font-bold px-8 py-4 rounded-full text-base transition-all shadow-xl"
          >
            Start Free Today
            <span className="w-7 h-7 rounded-full bg-slate-900 flex items-center justify-center flex-shrink-0 touch-auto">
              <svg width="12" height="12" viewBox="0 0 10 10" fill="none" aria-hidden="true">
                <path d="M2 8L8 2M8 2H4M8 2V6" stroke="white" strokeWidth="1.5" strokeLinecap="round"/>
              </svg>
            </span>
          </button>
        </div>
      </section>

      {/* ── FOOTER ───────────────────────────────────────────────────────── */}
      <footer className="bg-slate-900 text-slate-400 text-xs py-8 px-4 text-center space-y-1">
        <p>© 2026 HeatOps · Built for the FortyGuard Hackathon · Aug 3–17, 2026</p>
        <p>Algorithm: ISO 7933 WBGT · Hanna et al. 2013 · OSHA Heat Guidelines</p>
      </footer>
    </div>
  );
}
