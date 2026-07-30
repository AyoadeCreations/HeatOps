/**
 * Dashboard.tsx
 * Main layout component — composes all HeatOps sub-components.
 *
 * Layout:
 *   ┌─────────────────────────────────────────────────────────┐
 *   │  Hero: company name + date + SAVINGS BANNER             │
 *   ├─────────────────────┬───────────────────────────────────┤
 *   │ LEFT (2/5)          │ RIGHT (3/5)                       │
 *   │ Scenario toggle     │ ComparisonView (current vs rec)   │
 *   │ HeatCostBlock       │ AI Recommendations                │
 *   │ "What this means"   │                                   │
 *   │ Exposure breakdown  │                                   │
 *   ├─────────────────────┴───────────────────────────────────┤
 *   │ Site Cards (3 columns)                                  │
 *   └─────────────────────────────────────────────────────────┘
 */

import { useHeat } from '../context/HeatContext';
import HeatCostBlock from './HeatCostBlock';
import SiteCard from './SiteCard';
import RecommendationCard from './RecommendationCard';
import ComparisonView from './ComparisonView';
import type { Scenario } from '../types';
import { formatDateRelative, formatCurrency } from '../utils/formatters';
import { calculateSavings } from '../utils/calculations';

// ─── SKELETON STATES ──────────────────────────────────────────────────────────

function SiteCardSkeleton() {
  return (
    <div className="card p-4 space-y-3 animate-pulse" aria-busy="true">
      <div className="flex justify-between">
        <div className="skeleton h-4 w-32 rounded" />
        <div className="skeleton h-4 w-16 rounded" />
      </div>
      <div className="skeleton h-3 w-24 rounded" />
      <div className="skeleton h-10 w-full rounded" />
      <div className="space-y-2">
        <div className="skeleton h-3 w-full rounded" />
        <div className="skeleton h-3 w-4/5 rounded" />
      </div>
    </div>
  );
}

function RecommendationSkeleton() {
  return (
    <div className="card p-4 space-y-3 animate-pulse" aria-busy="true">
      <div className="flex justify-between">
        <div className="skeleton h-4 w-20 rounded" />
        <div className="skeleton h-5 w-24 rounded-full" />
      </div>
      <div className="skeleton h-4 w-full rounded" />
      <div className="skeleton h-4 w-3/4 rounded" />
      <div className="skeleton h-3 w-full rounded" />
      <div className="flex gap-4 pt-2">
        <div className="skeleton h-3 w-16 rounded" />
        <div className="skeleton h-3 w-16 rounded" />
        <div className="skeleton h-3 w-16 rounded" />
      </div>
    </div>
  );
}

function ComparisonSkeleton() {
  return (
    <div className="card p-4 space-y-3 animate-pulse" aria-busy="true">
      <div className="skeleton h-5 w-32 rounded" />
      <div className="skeleton h-20 w-full rounded-lg" />
      <div className="grid grid-cols-2 gap-3">
        <div className="skeleton h-28 rounded-lg" />
        <div className="skeleton h-28 rounded-lg" />
      </div>
    </div>
  );
}

// ─── SCENARIO TAB TOGGLE ──────────────────────────────────────────────────────

function ScenarioToggle({
  active,
  onChange,
}: {
  active: Scenario;
  onChange: (s: Scenario) => void;
}) {
  return (
    <div
      className="inline-flex rounded-lg bg-slate-100 p-0.5 gap-0.5"
      role="tablist"
      aria-label="Scenario selector"
    >
      {(['current', 'recommended'] as Scenario[]).map((s) => (
        <button
          key={s}
          role="tab"
          aria-selected={active === s}
          onClick={() => onChange(s)}
          className={`px-3 py-1.5 rounded text-xs font-semibold transition-all capitalize ${
            active === s
              ? s === 'recommended'
                ? 'bg-success text-white shadow-card'
                : 'bg-white text-slate-900 shadow-card'
              : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          {s === 'current' ? 'Current Plan' : '✓ Recommended'}
        </button>
      ))}
    </div>
  );
}

// ─── TOP SAVINGS BANNER ───────────────────────────────────────────────────────
// First thing a decision-maker sees — "here's what's at stake and how to fix it."

function TopSavingsBanner({
  currentCost,
  recommendedCost,
  loading,
}: {
  currentCost: number;
  recommendedCost: number;
  loading: boolean;
}) {
  if (loading) {
    return <div className="rounded-xl bg-slate-100 animate-pulse h-16" aria-busy="true" />;
  }

  const { dollarSavings, reductionPercent } = calculateSavings(currentCost, recommendedCost);
  if (dollarSavings <= 0) return null;

  return (
    <div
      className="rounded-xl bg-gradient-to-r from-success/10 via-success/5 to-primary-50 border border-success/25 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
      role="status"
      aria-label={`Potential savings: ${formatCurrency(dollarSavings)}`}
    >
      <div className="flex items-center gap-3">
        <span className="relative flex h-3 w-3 flex-shrink-0">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-success opacity-60" />
          <span className="relative inline-flex rounded-full h-3 w-3 bg-success" />
        </span>
        <div>
          <p className="text-sm font-semibold text-slate-800">
            Rescheduling saves{' '}
            <span className="text-success font-bold">{formatCurrency(dollarSavings)}</span>
            {' '}today
          </p>
          <p className="text-xs text-slate-500">
            {reductionPercent}% exposure reduction · See AI recommendations below
          </p>
        </div>
      </div>
      <span className="hidden sm:flex items-center gap-1 text-xs font-semibold text-success bg-success/10 px-2.5 py-1 rounded-full flex-shrink-0">
        ↓ {reductionPercent}% less cost
      </span>
    </div>
  );
}

// ─── WHAT THIS MEANS CALLOUT ──────────────────────────────────────────────────
// Plain-language interpretation for non-technical site managers.

function WhatThisMeans({
  totalCost,
  riskLevel,
  lostHours,
  affectedWorkers,
}: {
  totalCost: number;
  riskLevel: string;
  lostHours: number;
  affectedWorkers: number;
}) {
  type MsgKey = 'critical' | 'high' | 'moderate' | 'low';
  const messages: Record<MsgKey, { icon: string; color: string; text: string }> = {
    critical: {
      icon: '🔴',
      color: 'border-heat-critical/30 bg-heat-critical/5',
      text: `At current schedule, ${affectedWorkers} workers face extreme heat stress during peak hours. ${lostHours.toFixed(1)} productive hours will be lost — costing ${formatCurrency(totalCost)} before the day ends. Action required.`,
    },
    high: {
      icon: '🟠',
      color: 'border-heat-high/30 bg-heat-high/5',
      text: `Heat will meaningfully slow down ${affectedWorkers} workers today, eroding ${lostHours.toFixed(1)} hours of productivity. Apply the recommended reschedules to cut this by over half.`,
    },
    moderate: {
      icon: '🟡',
      color: 'border-heat-moderate/30 bg-heat-moderate/5',
      text: `Moderate heat impact across ${affectedWorkers} workers. Productivity losses are manageable but rescheduling high-intensity tasks still saves meaningful dollars.`,
    },
    low: {
      icon: '🟢',
      color: 'border-success/30 bg-success/5',
      text: `Conditions are within safe operating parameters. No significant heat impact expected today.`,
    },
  };

  const msg = messages[(riskLevel as MsgKey)] ?? messages.low;

  return (
    <div className={`rounded-lg border px-4 py-3 ${msg.color}`}>
      <p className="text-xs font-semibold text-slate-700 uppercase tracking-wide mb-1">
        {msg.icon} What this means
      </p>
      <p className="text-sm text-slate-700 leading-relaxed">{msg.text}</p>
    </div>
  );
}

// ─── EMPTY STATE ──────────────────────────────────────────────────────────────

function EmptyRecommendations() {
  return (
    <div className="card p-6 text-center text-sm text-slate-500">
      <p className="text-2xl mb-2" aria-hidden="true">✅</p>
      <p className="font-semibold text-slate-700">No critical recommendations</p>
      <p className="text-xs mt-1">All tasks have acceptable heat exposure under current conditions.</p>
    </div>
  );
}

// ─── MAIN DASHBOARD ───────────────────────────────────────────────────────────

export default function Dashboard() {
  const {
    company,
    forecast,
    currentAnalysis,
    recommendedAnalysis,
    activeScenario,
    setActiveScenario,
    loadingCompany,
    loadingForecast,
    loadingAnalysis,
    reload,
  } = useHeat();

  const isLoadingData = loadingCompany || loadingForecast;
  const isLoadingAnalysis = loadingAnalysis;

  // Derive active scenario data
  const activeAnalysis = activeScenario === 'current' ? currentAnalysis : recommendedAnalysis;
  const totalExposure = activeAnalysis?.analysis.totalExposure ?? null;

  // Change percent vs baseline for recommended scenario
  let changePercent: number | undefined;
  if (activeScenario === 'recommended' && currentAnalysis && recommendedAnalysis) {
    const curr = currentAnalysis.analysis.totalExposure.value;
    const rec = recommendedAnalysis.analysis.totalExposure.value;
    if (curr > 0) changePercent = Math.round(((rec - curr) / curr) * 100);
  }

  const recommendations = currentAnalysis?.analysis.recommendations ?? [];

  // Date label — guard against backend returning 'tomorrow' literal string
  const rawDate = currentAnalysis?.date ?? '';
  const dateLabel = rawDate && rawDate !== 'tomorrow'
    ? formatDateRelative(rawDate)
    : 'Tomorrow';

  const currentCost = currentAnalysis?.analysis.totalExposure.value ?? 0;
  const recommendedCost = recommendedAnalysis?.analysis.totalExposure.value ?? 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-5">

      {/* ── HERO HEADER ────────────────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
        <div>
          <h2 className="text-display-md text-slate-900">
            {company?.name ?? 'Loading…'}
          </h2>
          <p className="text-sm text-slate-500 mt-0.5">
            {company
              ? `${company.workers} workers · ${company.sites.length} sites · Phoenix, AZ`
              : ''}
            {dateLabel && (
              <span className="ml-2 font-medium text-slate-700">· {dateLabel}</span>
            )}
          </p>
        </div>

        <button
          onClick={reload}
          className="btn-ghost text-xs self-start sm:self-center flex-shrink-0"
          disabled={isLoadingData || isLoadingAnalysis}
          aria-label="Refresh data"
        >
          {isLoadingData || isLoadingAnalysis ? (
            <span
              className="inline-block w-3 h-3 border-2 border-slate-400 border-t-transparent rounded-full animate-spin"
              aria-hidden="true"
            />
          ) : (
            <span aria-hidden="true">↻</span>
          )}
          Refresh
        </button>
      </div>

      {/* ── KPI STAT ROW — Boltshift style ─────────────────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {/* Total Exposure */}
        <div className="card p-4 flex items-start justify-between gap-3">
          <div>
            <p className="stat-label">Total Exposure</p>
            {isLoadingAnalysis ? (
              <div className="skeleton h-8 w-24 rounded mt-1" />
            ) : (
              <>
                <p className="text-2xl font-bold tabular-nums text-heat-critical mt-0.5">
                  {currentCost > 0 ? `$${(currentCost).toLocaleString()}` : '$0'}
                </p>
                <p className="text-xs text-slate-400 mt-0.5">current plan · today</p>
              </>
            )}
          </div>
          <div className="w-9 h-9 rounded-xl bg-heat-critical/10 flex items-center justify-center flex-shrink-0 text-lg">🔥</div>
        </div>

        {/* Active Sites */}
        <div className="card p-4 flex items-start justify-between gap-3">
          <div>
            <p className="stat-label">Active Sites</p>
            {!company ? (
              <div className="skeleton h-8 w-10 rounded mt-1" />
            ) : (
              <>
                <p className="text-2xl font-bold text-slate-900 mt-0.5">{company.sites.length}</p>
                <p className="text-xs text-slate-400 mt-0.5">Phoenix, AZ</p>
              </>
            )}
          </div>
          <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0 text-lg">📍</div>
        </div>

        {/* Workers at Risk */}
        <div className="card p-4 flex items-start justify-between gap-3">
          <div>
            <p className="stat-label">Workers at Risk</p>
            {isLoadingAnalysis ? (
              <div className="skeleton h-8 w-16 rounded mt-1" />
            ) : (
              <>
                <p className="text-2xl font-bold text-heat-high mt-0.5 tabular-nums">
                  {currentAnalysis?.analysis.totalExposure.affectedWorkers ?? 0}
                </p>
                <p className="text-xs text-slate-400 mt-0.5">during peak hours</p>
              </>
            )}
          </div>
          <div className="w-9 h-9 rounded-xl bg-heat-high/10 flex items-center justify-center flex-shrink-0 text-lg">👷</div>
        </div>

        {/* Savings Available */}
        <div className="card p-4 flex items-start justify-between gap-3">
          <div>
            <p className="stat-label">Savings Available</p>
            {isLoadingAnalysis ? (
              <div className="skeleton h-8 w-24 rounded mt-1" />
            ) : (
              <>
                <p className="text-2xl font-bold text-success mt-0.5 tabular-nums">
                  {currentCost > 0 && recommendedCost > 0
                    ? `$${(currentCost - recommendedCost).toLocaleString()}`
                    : '$0'}
                </p>
                <p className="text-xs text-slate-400 mt-0.5">by rescheduling</p>
              </>
            )}
          </div>
          <div className="w-9 h-9 rounded-xl bg-success/10 flex items-center justify-center flex-shrink-0 text-lg">💰</div>
        </div>
      </div>

      {/* ── TOP SAVINGS BANNER — the #1 actionable insight ─────────────────── */}
      <TopSavingsBanner
        currentCost={currentCost}
        recommendedCost={recommendedCost}
        loading={isLoadingAnalysis}
      />

      {/* ── MAIN CONTENT GRID ──────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-5">

        {/* LEFT COLUMN */}
        <div className="md:col-span-1 lg:col-span-2 space-y-4">

          {/* Scenario toggle */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">Scenario View</p>
            <ScenarioToggle active={activeScenario} onChange={setActiveScenario} />
          </div>

          {/* Cost block */}
          {isLoadingAnalysis || !totalExposure ? (
            <HeatCostBlock
              value={0}
              currency="USD"
              affectedWorkers={0}
              lostHours={0}
              riskLevel="low"
              loading
            />
          ) : (
            <HeatCostBlock
              value={totalExposure.value}
              currency={totalExposure.currency}
              affectedWorkers={totalExposure.affectedWorkers}
              lostHours={totalExposure.lostHours}
              riskLevel={totalExposure.riskLevel}
              changePercent={changePercent}
            />
          )}

          {/* Plain-language interpretation */}
          {!isLoadingAnalysis && totalExposure && (
            <WhatThisMeans
              totalCost={totalExposure.value}
              riskLevel={totalExposure.riskLevel}
              lostHours={totalExposure.lostHours}
              affectedWorkers={totalExposure.affectedWorkers}
            />
          )}

          {/* Exposure breakdown */}
          {activeAnalysis && activeAnalysis.analysis.exposureByTime.length > 0 && (
            <div className="card p-4">
              <p className="stat-label mb-3">Exposure Breakdown</p>
              <div>
                {activeAnalysis.analysis.exposureByTime.map((ew, i) => (
                  <div key={i} className="data-row text-xs">
                    <div>
                      <p className="font-medium text-slate-800">{ew.task}</p>
                      <p className="text-slate-500">
                        {ew.siteName} · {ew.window}
                      </p>
                    </div>
                    <div className="text-right ml-3 flex-shrink-0">
                      <p className="font-semibold text-slate-900">
                        ${ew.costExposure.toLocaleString()}
                      </p>
                      <p className="text-slate-500">
                        {Math.round(ew.productivityLoss * 100)}% loss · {ew.wbgt_c}°C WBGT
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* RIGHT COLUMN */}
        <div className="md:col-span-1 lg:col-span-3 space-y-4">

          {/* Plan Comparison — always rendered, not optional */}
          {isLoadingAnalysis || !currentAnalysis || !recommendedAnalysis ? (
            <ComparisonSkeleton />
          ) : (
            <div className="card p-4">
              <p className="stat-label mb-3">Plan Comparison</p>
              <ComparisonView
                currentAnalysis={currentAnalysis}
                recommendedAnalysis={recommendedAnalysis}
              />
            </div>
          )}

          {/* AI Recommendations */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm font-semibold text-slate-900">
                AI Recommendations
                {recommendations.length > 0 && (
                  <span className="ml-2 inline-flex items-center justify-center w-5 h-5 rounded-full bg-heat-critical/10 text-heat-critical text-xs font-bold">
                    {recommendations.length}
                  </span>
                )}
              </p>
              {recommendations.length > 0 && (
                <p className="text-xs text-slate-400">sorted by savings impact</p>
              )}
            </div>

            {isLoadingAnalysis ? (
              <div className="space-y-3">
                <RecommendationSkeleton />
                <RecommendationSkeleton />
              </div>
            ) : recommendations.length > 0 ? (
              <div className="space-y-3">
                {recommendations.map((rec) => (
                  <RecommendationCard key={rec.priority} recommendation={rec} />
                ))}
              </div>
            ) : (
              <EmptyRecommendations />
            )}
          </div>
        </div>
      </div>

      {/* ── SITE CARDS ─────────────────────────────────────────────────────── */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <p className="text-sm font-semibold text-slate-900">
            Site Conditions
            {company && (
              <span className="ml-2 text-xs font-normal text-slate-500">
                {company.sites.length} active sites
              </span>
            )}
          </p>
          <p className="text-xs text-slate-400 hidden sm:block">
            Hourly WBGT · scheduled task exposure
          </p>
        </div>

        {isLoadingData || !company || !forecast ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <SiteCardSkeleton />
            <SiteCardSkeleton />
            <SiteCardSkeleton />
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {company.sites.map((site) => {
              const siteForecast = forecast.siteForecasts.find(
                (sf) => sf.siteId === site.id
              );
              const scheduledTasks = company.tasks.filter((t) =>
                t.scheduledSites.includes(site.id)
              );
              const exposureWindows =
                activeAnalysis?.analysis.exposureByTime.filter(
                  (ew) => ew.siteId === site.id
                ) ?? [];

              if (!siteForecast) return null;

              return (
                <SiteCard
                  key={site.id}
                  siteId={site.id}
                  siteName={site.name}
                  workerCount={site.workerCount}
                  location={site.location}
                  hourlyForecast={siteForecast.hourlyForecast}
                  scheduledTasks={scheduledTasks}
                  exposureWindows={exposureWindows}
                />
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
