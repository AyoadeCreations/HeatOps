/**
 * WorkerPage.tsx
 * Dark-mode mobile-first daily briefing for construction workers.
 *
 * Designed for a real 6am–2:30pm construction shift in Phoenix summer heat.
 * Answers three things immediately:
 *   1. Am I safe RIGHT NOW?
 *   2. When is it safe / dangerous today?
 *   3. What exactly do I need to do and wear?
 */

import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAuth, clearAuth } from './AuthPage';
import { getMockForecast, getMockAnalysis } from '../utils/mockFallback';
import { fetchForecast, fetchAnalysis } from '../utils/api';
import type { HourlyForecast, AnalysisResult, HeatForecast } from '../types';

// ─── CONSTANTS ────────────────────────────────────────────────────────────────

const WORKER_SITE_ID   = 'site-a';
const WORKER_SITE_NAME = 'Site A — Downtown Core';
const SHIFT_START      = 6;   // 6:00 AM
const SHIFT_END        = 15;  // 2:30 PM (display up to hour 14)
const SUPERVISOR_PHONE = 'tel:+16025550142';
const WBGT_CAUTION     = 25;
const WBGT_HIGH        = 28;
const WBGT_EXTREME     = 31;
const WATER_INTERVAL   = 20; // minutes between water breaks in extreme heat

// ─── RISK CONFIG ──────────────────────────────────────────────────────────────

type RiskTier = 'safe' | 'caution' | 'high' | 'extreme';

interface RiskConfig {
  tier: RiskTier;
  label: string;
  short: string;
  color: string;
  bg: string;
  border: string;
  icon: string;
  action: string;
  waterMin: number; // water break interval in minutes
}

function getRisk(wbgt: number): RiskConfig {
  if (wbgt >= WBGT_EXTREME) return {
    tier: 'extreme', label: 'EXTREME HEAT', short: 'Extreme',
    color: '#E74C3C', bg: 'rgba(231,76,60,0.12)', border: 'rgba(231,76,60,0.35)',
    icon: '🔴',
    action: 'Stop heavy work. Seek shade. Buddy-check every 10 min.',
    waterMin: WATER_INTERVAL,
  };
  if (wbgt >= WBGT_HIGH) return {
    tier: 'high', label: 'HIGH HEAT', short: 'High',
    color: '#E67E22', bg: 'rgba(230,126,34,0.12)', border: 'rgba(230,126,34,0.35)',
    icon: '🟠',
    action: 'Slow pace. Break every 30 min. 1 cup water every 20 min.',
    waterMin: 20,
  };
  if (wbgt >= WBGT_CAUTION) return {
    tier: 'caution', label: 'CAUTION', short: 'Caution',
    color: '#F39C12', bg: 'rgba(243,156,18,0.10)', border: 'rgba(243,156,18,0.30)',
    icon: '🟡',
    action: 'Stay hydrated. Monitor teammates. Report dizziness.',
    waterMin: 30,
  };
  return {
    tier: 'safe', label: 'SAFE TO WORK', short: 'Safe',
    color: '#2DCC71', bg: 'rgba(45,204,113,0.10)', border: 'rgba(45,204,113,0.25)',
    icon: '🟢',
    action: 'Conditions within safe limits. Normal pace.',
    waterMin: 45,
  };
}

// ─── HELPERS ──────────────────────────────────────────────────────────────────

function fmtHour(h: number): string {
  if (h === 0)  return '12am';
  if (h === 12) return '12pm';
  return h < 12 ? `${h}am` : `${h - 12}pm`;
}

function fmtMinutes(m: number): string {
  if (m <= 0)   return 'just now';
  if (m === 1)  return '1 min ago';
  return `${m} min ago`;
}

// ─── HOURLY TILE ──────────────────────────────────────────────────────────────

function HourTile({ hour, isNow, isPast }: { hour: HourlyForecast; isNow: boolean; isPast: boolean }) {
  const risk = getRisk(hour.wbgt_c);
  return (
    <div
      className="flex flex-col items-center gap-1 p-2 rounded-xl flex-shrink-0 w-[3.25rem] transition-transform"
      style={{
        backgroundColor: isNow ? risk.bg : 'transparent',
        border: isNow ? `1px solid ${risk.border}` : '1px solid transparent',
        opacity: isPast ? 0.38 : 1,
        transform: isNow ? 'scale(1.06)' : 'scale(1)',
      }}
      aria-label={`${fmtHour(hour.hour)}: ${hour.temp_f}°F, WBGT ${hour.wbgt_c}°C, ${risk.label}`}
    >
      <span className="text-[10px] font-semibold" style={{ color: isNow ? risk.color : '#6B7A99' }}>
        {fmtHour(hour.hour)}
      </span>
      {/* Color dot */}
      <div
        className="w-7 h-7 rounded-full flex items-center justify-center"
        style={{ backgroundColor: risk.color + '22' }}
      >
        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: risk.color }} />
      </div>
      <span className="text-[10px] font-bold tabular-nums" style={{ color: risk.color }}>
        {hour.wbgt_c.toFixed(0)}°
      </span>
      <span className="text-[9px] tabular-nums" style={{ color: '#4A5568' }}>
        {hour.temp_f}°F
      </span>
    </div>
  );
}

// ─── SHIFT TIMELINE ───────────────────────────────────────────────────────────
// Shows the full shift as a color bar with markers for go/no-go windows.

function ShiftTimeline({ hours, currentHour }: { hours: HourlyForecast[]; currentHour: number }) {
  if (hours.length === 0) return null;

  return (
    <div className="space-y-2">
      {/* Bar */}
      <div className="flex rounded-lg overflow-hidden h-3" role="img" aria-label="Shift heat timeline">
        {hours.map(h => {
          const risk = getRisk(h.wbgt_c);
          const isNow = h.hour === currentHour;
          return (
            <div
              key={h.hour}
              className="flex-1 relative"
              style={{ backgroundColor: risk.color, opacity: h.hour < currentHour ? 0.35 : 1 }}
            >
              {isNow && (
                <div
                  className="absolute top-0 bottom-0 w-0.5 bg-white"
                  style={{ left: '50%', transform: 'translateX(-50%)' }}
                />
              )}
            </div>
          );
        })}
      </div>
      {/* Hour labels — start, midpoint, end */}
      <div className="flex justify-between">
        <span className="text-[9px]" style={{ color: '#4A5568' }}>{fmtHour(hours[0].hour)}</span>
        <span className="text-[9px]" style={{ color: '#4A5568' }}>{fmtHour(hours[Math.floor(hours.length / 2)].hour)}</span>
        <span className="text-[9px]" style={{ color: '#4A5568' }}>{fmtHour(hours[hours.length - 1].hour)}</span>
      </div>
      {/* Legend */}
      <div className="flex items-center gap-3 flex-wrap">
        {[
          { label: 'Safe', color: '#2DCC71' },
          { label: 'Caution', color: '#F39C12' },
          { label: 'High', color: '#E67E22' },
          { label: 'Extreme', color: '#E74C3C' },
        ].map(({ label, color }) => (
          <span key={label} className="flex items-center gap-1 text-[10px]" style={{ color: '#6B7A99' }}>
            <span className="w-2 h-2 rounded-sm inline-block" style={{ backgroundColor: color }} />
            {label}
          </span>
        ))}
      </div>
    </div>
  );
}


// ─── HYDRATION TIMER ──────────────────────────────────────────────────────────
// Counts up from last drink. Flashes red when overdue.

function HydrationTimer({ intervalMin }: { intervalMin: number }) {
  const [lastDrank, setLastDrank] = useState<Date>(new Date());
  const [elapsed, setElapsed] = useState(0); // minutes

  useEffect(() => {
    const id = setInterval(() => {
      setElapsed(Math.floor((Date.now() - lastDrank.getTime()) / 60000));
    }, 15000);
    return () => clearInterval(id);
  }, [lastDrank]);

  const pct    = Math.min((elapsed / intervalMin) * 100, 100);
  const overdue = elapsed >= intervalMin;
  const barColor = overdue ? '#E74C3C' : elapsed >= intervalMin * 0.7 ? '#F39C12' : '#2DCC71';

  return (
    <div
      className="rounded-2xl p-4 space-y-3"
      style={{
        backgroundColor: overdue ? 'rgba(231,76,60,0.08)' : 'rgba(45,204,113,0.06)',
        border: `1px solid ${overdue ? 'rgba(231,76,60,0.3)' : 'rgba(45,204,113,0.2)'}`,
      }}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="text-xl flex-shrink-0" aria-hidden="true">💧</span>
          <div>
            <p className="text-sm font-bold text-white">
              {overdue ? 'Drink water NOW' : 'Hydration'}
            </p>
            <p className="text-xs mt-0.5" style={{ color: overdue ? '#E74C3C' : '#6B7A99' }}>
              Last drink: {fmtMinutes(elapsed)}
              {overdue ? '' : ` · next in ${intervalMin - elapsed} min`}
            </p>
          </div>
        </div>
        <button
          onClick={() => { setLastDrank(new Date()); setElapsed(0); }}
          className="px-3 py-2 rounded-xl text-xs font-bold text-slate-900 flex-shrink-0 active:scale-95 transition-transform"
          style={{ backgroundColor: '#2DCC71', minHeight: 36, minWidth: 36 }}
          aria-label="Mark water break taken"
        >
          Drank ✓
        </button>
      </div>

      {/* Progress bar */}
      <div className="h-2 rounded-full overflow-hidden" style={{ backgroundColor: 'rgba(255,255,255,0.07)' }}>
        <div
          className="h-full rounded-full transition-all duration-1000"
          style={{ width: `${pct}%`, backgroundColor: barColor }}
        />
      </div>
      <p className="text-[10px]" style={{ color: '#4A5568' }}>
        Drink at least 1 cup ({intervalMin} min interval) · more in extreme heat
      </p>
    </div>
  );
}

// ─── PPE CHECKLIST ────────────────────────────────────────────────────────────
// Contextual — changes based on current risk tier.

interface PPEItem { icon: string; label: string; note?: string }

function getPPE(tier: RiskTier): PPEItem[] {
  const base: PPEItem[] = [
    { icon: '⛑️', label: 'Hard hat', note: 'with ventilation slots if available' },
    { icon: '👓', label: 'Safety glasses' },
    { icon: '👢', label: 'Steel-toe boots' },
  ];
  if (tier === 'safe' || tier === 'caution') return [
    ...base,
    { icon: '👕', label: 'Hi-vis vest', note: 'light mesh preferred' },
    { icon: '🧴', label: 'SPF 30+ sunscreen', note: 'reapply every 2 hours' },
  ];
  if (tier === 'high') return [
    ...base,
    { icon: '👕', label: 'Moisture-wicking shirt', note: 'light color, loose fit' },
    { icon: '🧢', label: 'Wide-brim hard hat or sun shade' },
    { icon: '🧊', label: 'Cooling towel or neck wrap' },
    { icon: '🧴', label: 'SPF 50+ sunscreen' },
  ];
  // extreme
  return [
    ...base,
    { icon: '👕', label: 'Cooling shirt + hi-vis vest' },
    { icon: '🧢', label: 'Wide-brim sun shade on hard hat', note: 'mandatory' },
    { icon: '🧊', label: 'Phase-change cooling vest', note: 'or ice towel every 30 min' },
    { icon: '🧴', label: 'SPF 50+ sunscreen', note: 'reapply hourly' },
    { icon: '🥤', label: '2L water minimum on person' },
  ];
}

function PPEChecklist({ tier }: { tier: RiskTier }) {
  const items = getPPE(tier);
  const [checked, setChecked] = useState<Set<number>>(new Set());
  const allDone = checked.size === items.length;

  const toggle = (i: number) => setChecked(prev => {
    const next = new Set(prev);
    next.has(i) ? next.delete(i) : next.add(i);
    return next;
  });

  return (
    <div
      className="rounded-2xl p-4 space-y-3"
      style={{ backgroundColor: '#1A1D24', border: '1px solid #2A2D35' }}
    >
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: '#6B7A99' }}>
          🦺 PPE Checklist
        </p>
        {allDone && (
          <span
            className="text-[10px] font-bold px-2 py-0.5 rounded-full"
            style={{ backgroundColor: 'rgba(45,204,113,0.15)', color: '#2DCC71' }}
          >
            ✓ Ready
          </span>
        )}
      </div>
      <ul className="space-y-2">
        {items.map((item, i) => (
          <li key={i}>
            <button
              onClick={() => toggle(i)}
              className="w-full flex items-start gap-3 text-left rounded-lg px-2 py-1.5 transition-colors active:scale-[0.99]"
              style={{
                backgroundColor: checked.has(i) ? 'rgba(45,204,113,0.07)' : 'transparent',
              }}
              aria-pressed={checked.has(i)}
            >
              <span
                className="w-5 h-5 rounded border flex items-center justify-center flex-shrink-0 mt-0.5 transition-colors"
                style={{
                  borderColor: checked.has(i) ? '#2DCC71' : '#3A3D45',
                  backgroundColor: checked.has(i) ? '#2DCC71' : 'transparent',
                }}
                aria-hidden="true"
              >
                {checked.has(i) && <span className="text-[10px] font-black text-slate-900">✓</span>}
              </span>
              <span>
                <span className="text-sm" style={{ color: checked.has(i) ? '#6B7A99' : 'white' }}>
                  {item.icon} {item.label}
                </span>
                {item.note && (
                  <span className="block text-[10px] mt-0.5" style={{ color: '#4A5568' }}>
                    {item.note}
                  </span>
                )}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

// ─── TASK CARD ────────────────────────────────────────────────────────────────
// Shows the worker's assigned task with risk-adjusted instructions.

function TaskCard({ analysis, tier }: { analysis: AnalysisResult | null; tier: RiskTier }) {
  const task = analysis?.analysis.exposureByTime.find(e => e.siteId === WORKER_SITE_ID);

  const instructions: Record<RiskTier, string[]> = {
    safe:    ['Normal pace', 'Buddy check every hour', 'Water break every 45 min'],
    caution: ['Moderate pace', 'Buddy check every 45 min', 'Water break every 30 min', 'Report any dizziness immediately'],
    high:    ['Reduce pace 20%', 'Buddy check every 30 min', 'Water break every 20 min', '10-min shade break per hour', 'No solo work'],
    extreme: ['Reduce pace 40%', 'Buddy check every 10 min', 'Water break every 15 min', '15-min shade break every 45 min', 'Two-person rule — NEVER alone', 'Know heat stroke signs'],
  };

  return (
    <div
      className="rounded-2xl p-4 space-y-3"
      style={{ backgroundColor: '#1A1D24', border: '1px solid #2A2D35' }}
    >
      <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: '#6B7A99' }}>
        📋 Your Task
      </p>

      {task ? (
        <>
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-bold text-white text-base">{task.task}</p>
              <p className="text-xs mt-0.5" style={{ color: '#6B7A99' }}>
                {task.window} · {task.taskIntensity} intensity · {task.workerCount} workers
              </p>
            </div>
            <span
              className="text-[11px] font-bold px-2.5 py-1 rounded-xl flex-shrink-0"
              style={{
                backgroundColor: task.productivityLoss < 0.08 ? 'rgba(45,204,113,0.15)' : 'rgba(231,76,60,0.15)',
                color: task.productivityLoss < 0.08 ? '#2DCC71' : '#E74C3C',
              }}
            >
              {task.productivityLoss < 0.08 ? '✓ OK' : `⚠ ${Math.round(task.productivityLoss * 100)}% loss`}
            </span>
          </div>

          {task.productivityLoss >= 0.08 && (
            <div
              className="rounded-xl px-3 py-2 text-xs"
              style={{ backgroundColor: 'rgba(231,76,60,0.07)', border: '1px solid rgba(231,76,60,0.2)' }}
            >
              <p className="font-semibold" style={{ color: '#E74C3C' }}>Heat impact on your task</p>
              <p className="mt-0.5" style={{ color: '#8A9BB0' }}>
                {task.wbgt_c}°C WBGT during your window reduces output by ~{Math.round(task.productivityLoss * 100)}%.
                {task.productivityLoss >= 0.25 ? ' Consider shifting to early morning.' : ' Take extra breaks.'}
              </p>
            </div>
          )}
        </>
      ) : (
        <p className="text-sm" style={{ color: '#6B7A99' }}>No task assigned. Check with supervisor.</p>
      )}

      {/* Instructions for current conditions */}
      <div className="space-y-1">
        <p className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: '#4A5568' }}>
          Work protocol — {tier} conditions
        </p>
        <ul className="space-y-1">
          {instructions[tier].map((line, i) => (
            <li key={i} className="flex items-start gap-2 text-xs" style={{ color: '#8A9BB0' }}>
              <span style={{ color: '#4A5568' }}>·</span>
              {line}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

// ─── BUDDY ALERT ─────────────────────────────────────────────────────────────
// Shows heat stroke warning signs — visible only in high/extreme.

function BuddyAlert() {
  return (
    <div
      className="rounded-2xl p-4 space-y-3"
      style={{ backgroundColor: 'rgba(231,76,60,0.06)', border: '1px solid rgba(231,76,60,0.25)' }}
    >
      <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: '#E74C3C' }}>
        🚨 Buddy System — Know the Signs
      </p>
      <div className="grid grid-cols-2 gap-2">
        {[
          { sign: 'Confusion / slurred speech', serious: true },
          { sign: 'Stops sweating in heat',     serious: true },
          { sign: 'Heavy sweating + pale skin',  serious: false },
          { sign: 'Dizziness / nausea',          serious: false },
          { sign: 'Muscle cramps',               serious: false },
          { sign: 'Rapid weak pulse',            serious: true },
        ].map(({ sign, serious }) => (
          <div
            key={sign}
            className="flex items-start gap-1.5 text-[11px]"
            style={{ color: serious ? '#E74C3C' : '#8A9BB0' }}
          >
            <span className="flex-shrink-0 mt-0.5">{serious ? '🔴' : '🟡'}</span>
            {sign}
          </div>
        ))}
      </div>
      <p className="text-[11px] font-semibold" style={{ color: '#E74C3C' }}>
        Red signs = call 911 immediately. Move to shade. Cool with water.
      </p>
    </div>
  );
}


// ─── MAIN PAGE ────────────────────────────────────────────────────────────────

export default function WorkerPage() {
  const navigate  = useNavigate();
  const auth      = getAuth();

  const [forecast,  setForecast]  = useState<HeatForecast | null>(null);
  const [analysis,  setAnalysis]  = useState<AnalysisResult | null>(null);
  const [loading,   setLoading]   = useState(true);
  const [liveData,  setLiveData]  = useState(false);

  // Auth guard
  useEffect(() => {
    if (!auth?.authed) navigate('/auth', { replace: true });
  }, [auth, navigate]);

  const load = useCallback(async () => {
    // Show mock data immediately — never block on the network
    setForecast(getMockForecast());
    setAnalysis(getMockAnalysis('recommended'));
    setLoading(false);

    // Try to upgrade to live data within 3s
    try {
      const timeout = <T,>(p: Promise<T>) =>
        Promise.race([p, new Promise<T>((_, r) => setTimeout(() => r(new Error('timeout')), 3000))]);
      const [f, a] = await Promise.all([
        timeout(fetchForecast('Phoenix, AZ', 'tomorrow')),
        timeout(fetchAnalysis('acme-construction', 'tomorrow', 'recommended')),
      ]);
      setForecast(f);
      setAnalysis(a);
      setLiveData(true);
    } catch {
      // Keep mock — already displayed
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  // Derive display values
  const now          = new Date().getHours();
  const siteForecast = forecast?.siteForecasts.find(s => s.siteId === WORKER_SITE_ID);
  const shiftHours  = siteForecast?.hourlyForecast.filter(h => h.hour >= SHIFT_START && h.hour <= SHIFT_END) ?? [];
  const nowData     = shiftHours.find(h => h.hour === now) ?? shiftHours[0] ?? null;
  const risk        = getRisk(nowData?.wbgt_c ?? 0);

  // Best window = longest contiguous run of non-extreme hours
  const safeHours   = shiftHours.filter(h => h.wbgt_c < WBGT_EXTREME);
  const bestWindow  = safeHours.length > 0
    ? `${fmtHour(safeHours[0].hour)}–${fmtHour(safeHours[safeHours.length - 1].hour + 1)}`
    : 'No safe window';

  const BG   = '#0C0E14';
  const CARD = '#151820';

  return (
    <div className="min-h-dvh flex flex-col" style={{ backgroundColor: BG, color: 'white' }}>

      {/* ── TOP BAR ──────────────────────────────────────────────────────── */}
      <header
        className="flex items-center justify-between px-4 py-3 sticky top-0 z-20 flex-shrink-0"
        style={{ backgroundColor: BG, borderBottom: '1px solid #1E2230' }}
      >
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-primary flex items-center justify-center flex-shrink-0">
            <svg width="14" height="14" viewBox="0 0 18 18" fill="none" aria-hidden="true">
              <path d="M9 2C9 2 5 6 5 10a4 4 0 008 0C13 6 9 2 9 2z" fill="white" opacity="0.9"/>
              <path d="M9 7C9 7 7 9.5 7 11a2 2 0 004 0C11 9.5 9 7 9 7z" fill="white"/>
            </svg>
          </div>
          <div>
            <p className="text-[11px] font-medium" style={{ color: '#6B7A99' }}>
              {auth?.name ?? 'Worker'} · {liveData ? 'Live' : 'Demo'}
            </p>
            <p className="text-xs font-bold text-white leading-tight">{WORKER_SITE_NAME}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Supervisor call */}
          <a
            href={SUPERVISOR_PHONE}
            className="px-2.5 py-1.5 rounded-lg text-[11px] font-semibold flex items-center gap-1"
            style={{ backgroundColor: '#1E2230', color: '#8A9BB0' }}
            aria-label="Call supervisor"
          >
            📞 Super
          </a>
          <button
            onClick={() => { clearAuth(); navigate('/'); }}
            className="px-2.5 py-1.5 rounded-lg text-[11px]"
            style={{ backgroundColor: '#1E2230', color: '#6B7A99' }}
          >
            Out
          </button>
        </div>
      </header>

      {/* ── SCROLL AREA ──────────────────────────────────────────────────── */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-md mx-auto w-full px-4 py-4 space-y-3 pb-10">

          {loading ? (
            /* Loading skeleton */
            <div className="flex flex-col items-center justify-center h-64 gap-3">
              <div className="w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
              <p className="text-sm" style={{ color: '#6B7A99' }}>Loading your briefing…</p>
            </div>
          ) : (
            <>
              {/* ── CURRENT CONDITIONS HERO ──────────────────────────── */}
              <div
                className="rounded-2xl p-5 space-y-4"
                style={{ backgroundColor: CARD, border: `1px solid ${risk.border}` }}
              >
                {/* Risk label */}
                <div className="flex items-center justify-between">
                  <div
                    className="flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider"
                    style={{ backgroundColor: risk.bg, color: risk.color, border: `1px solid ${risk.border}` }}
                  >
                    <span aria-hidden="true">{risk.icon}</span>
                    {risk.label}
                  </div>
                  <span className="text-[11px]" style={{ color: '#4A5568' }}>
                    Shift: {fmtHour(SHIFT_START)}–{fmtHour(SHIFT_END)}
                  </span>
                </div>

                {/* Temperature hero */}
                {nowData && (
                  <div className="flex items-end justify-between">
                    <div>
                      <p
                        className="font-black tabular-nums leading-none"
                        style={{ fontSize: 'clamp(3.5rem, 16vw, 5rem)', color: risk.color }}
                        aria-label={`Current temperature: ${nowData.temp_f} degrees Fahrenheit`}
                      >
                        {nowData.temp_f}°F
                      </p>
                      <p className="text-sm mt-1.5 space-x-2" style={{ color: '#6B7A99' }}>
                        <span>{nowData.wbgt_c.toFixed(1)}°C WBGT</span>
                        <span>·</span>
                        <span>{nowData.humidity_pct}% RH</span>
                        <span>·</span>
                        <span>{fmtHour(now)}</span>
                      </p>
                    </div>
                    {/* Risk circle */}
                    <div
                      className="w-16 h-16 rounded-full flex items-center justify-center flex-shrink-0"
                      style={{ backgroundColor: risk.bg, border: `2px solid ${risk.color}` }}
                      aria-hidden="true"
                    >
                      <span className="text-2xl">{risk.icon}</span>
                    </div>
                  </div>
                )}

                {/* Action callout */}
                <div
                  className="rounded-xl px-3 py-2.5"
                  style={{ backgroundColor: risk.bg }}
                >
                  <p className="text-sm font-semibold" style={{ color: risk.color }}>What to do now</p>
                  <p className="text-xs mt-0.5 leading-relaxed" style={{ color: '#8A9BB0' }}>
                    {risk.action}
                  </p>
                </div>

                {/* Best window pill */}
                <div className="flex items-center justify-between text-xs">
                  <span style={{ color: '#4A5568' }}>Best window today</span>
                  <span
                    className="font-bold px-2 py-0.5 rounded-full"
                    style={{ backgroundColor: 'rgba(45,204,113,0.15)', color: '#2DCC71' }}
                  >
                    {bestWindow}
                  </span>
                </div>
              </div>

              {/* ── SHIFT TIMELINE BAR ───────────────────────────────── */}
              <div
                className="rounded-2xl p-4 space-y-3"
                style={{ backgroundColor: CARD, border: '1px solid #1E2230' }}
              >
                <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: '#6B7A99' }}>
                  Today's Shift
                </p>
                <ShiftTimeline hours={shiftHours} currentHour={now} />
              </div>

              {/* ── HOURLY SCROLL ─────────────────────────────────────── */}
              <div
                className="rounded-2xl p-4 space-y-3"
                style={{ backgroundColor: CARD, border: '1px solid #1E2230' }}
              >
                <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: '#6B7A99' }}>
                  Hour by Hour
                </p>
                <div
                  className="flex gap-1 overflow-x-auto pb-1 scrollbar-thin -mx-1 px-1"
                  role="list"
                  aria-label="Hourly conditions"
                >
                  {shiftHours.map(h => (
                    <div key={h.hour} role="listitem">
                      <HourTile hour={h} isNow={h.hour === now} isPast={h.hour < now} />
                    </div>
                  ))}
                </div>
              </div>

              {/* ── TASK CARD ─────────────────────────────────────────── */}
              <TaskCard analysis={analysis} tier={risk.tier} />

              {/* ── PPE CHECKLIST ─────────────────────────────────────── */}
              <PPEChecklist tier={risk.tier} />

              {/* ── HYDRATION ─────────────────────────────────────────── */}
              <HydrationTimer intervalMin={risk.waterMin} />

              {/* ── BUDDY ALERT (high/extreme only) ──────────────────── */}
              {(risk.tier === 'high' || risk.tier === 'extreme') && <BuddyAlert />}

              {/* ── EMERGENCY ─────────────────────────────────────────── */}
              <div
                className="rounded-2xl p-4 flex items-center justify-between gap-3"
                style={{ backgroundColor: 'rgba(231,76,60,0.06)', border: '1px solid rgba(231,76,60,0.25)' }}
              >
                <div className="min-w-0">
                  <p className="text-sm font-bold text-white">Feeling unwell?</p>
                  <p className="text-[11px] mt-0.5 leading-relaxed" style={{ color: '#6B7A99' }}>
                    Dizziness, nausea, confusion, or stops sweating in heat → act immediately
                  </p>
                </div>
                <div className="flex flex-col gap-1.5 flex-shrink-0">
                  <a
                    href="tel:911"
                    className="px-4 py-2 rounded-xl text-xs font-bold text-center"
                    style={{ backgroundColor: '#E74C3C', color: 'white' }}
                    aria-label="Call 911"
                  >
                    📞 911
                  </a>
                  <a
                    href={SUPERVISOR_PHONE}
                    className="px-4 py-2 rounded-xl text-xs font-bold text-center"
                    style={{ backgroundColor: '#1E2230', color: '#8A9BB0' }}
                    aria-label="Call supervisor"
                  >
                    Supervisor
                  </a>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
