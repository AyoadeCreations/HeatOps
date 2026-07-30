/**
 * ComparisonView.tsx
 * Side-by-side comparison of current vs recommended heat exposure scenarios.
 * The core "before/after" moment: shows exactly how much can be saved.
 */

import type { ComparisonViewProps } from '../types';
import { formatCurrency, formatWorkers, formatHours, formatRiskLevel } from '../utils/formatters';
import { calculateSavings, riskLevelToBg } from '../utils/calculations';

// ─── SCENARIO COLUMN ──────────────────────────────────────────────────────────

interface ScenarioColumnProps {
  label: string;
  value: number;
  affectedWorkers: number;
  lostHours: number;
  riskLevel: string;
  isRecommended?: boolean;
}

function ScenarioColumn({
  label,
  value,
  affectedWorkers,
  lostHours,
  riskLevel,
  isRecommended = false,
}: ScenarioColumnProps) {
  const badgeColor = riskLevelToBg(riskLevel as any);
  const borderClass = isRecommended
    ? 'border-2 border-success'
    : 'border border-slate-200';

  return (
    <div className={`rounded-lg p-4 ${isRecommended ? 'bg-success/5' : 'bg-slate-50'} ${borderClass} relative`}>
      {isRecommended && (
        <div className="absolute -top-3 left-1/2 -translate-x-1/2">
          <span className="bg-success text-white text-xs font-bold px-2.5 py-0.5 rounded-full whitespace-nowrap">
            ✓ Recommended
          </span>
        </div>
      )}

      <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3 mt-1">
        {label}
      </p>

      {/* Big number */}
      <p
        className={`tabular-nums font-bold leading-none mb-3 ${isRecommended ? 'text-success' : 'text-heat-critical'}`}
        style={{ fontSize: '2rem', letterSpacing: '-0.025em' }}
        aria-label={`${label} cost: ${formatCurrency(value)}`}
      >
        {formatCurrency(value)}
      </p>

      {/* Stats */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs text-slate-500">Affected Workers</span>
          <span className="text-xs font-semibold text-slate-800">{formatWorkers(affectedWorkers)}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-xs text-slate-500">Lost Hours</span>
          <span className="text-xs font-semibold text-slate-800">{formatHours(lostHours)}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-xs text-slate-500">Risk Level</span>
          <span className={`badge ${badgeColor}`}>{formatRiskLevel(riskLevel)}</span>
        </div>
      </div>
    </div>
  );
}

// ─── SAVINGS BANNER ───────────────────────────────────────────────────────────

function SavingsBanner({
  dollarSavings,
  reductionPercent,
  workersSaved,
}: {
  dollarSavings: number;
  reductionPercent: number;
  workersSaved: number;
}) {
  return (
    <div className="bg-gradient-to-r from-success/10 to-primary-50 rounded-lg p-4 border border-success/20 text-center">
      <p className="text-xs font-medium text-slate-500 uppercase tracking-wide mb-1">By switching to recommended plan</p>
      <p
        className="text-success font-bold tabular-nums"
        style={{ fontSize: '2.5rem', letterSpacing: '-0.03em', lineHeight: 1 }}
        aria-label={`Potential savings: ${formatCurrency(dollarSavings)}`}
      >
        ↓ {formatCurrency(dollarSavings)}
      </p>
      <p className="text-sm text-slate-600 mt-1">in heat exposure costs</p>

      <div className="flex flex-wrap justify-center gap-6 mt-3 pt-3 border-t border-success/10">
        <div>
          <p className="text-lg font-bold text-success">{reductionPercent}%</p>
          <p className="text-xs text-slate-500">cost reduction</p>
        </div>
        <div>
          <p className="text-lg font-bold text-primary">{formatWorkers(workersSaved)}</p>
          <p className="text-xs text-slate-500">protected</p>
        </div>
      </div>
    </div>
  );
}

// ─── MAIN COMPONENT ───────────────────────────────────────────────────────────

export default function ComparisonView({
  currentAnalysis,
  recommendedAnalysis,
}: ComparisonViewProps) {
  const current = currentAnalysis.analysis.totalExposure;
  const recommended = recommendedAnalysis.analysis.totalExposure;

  const { dollarSavings, reductionPercent } = calculateSavings(current.value, recommended.value);
  const workersSaved = Math.max(0, current.affectedWorkers - recommended.affectedWorkers);

  return (
    <section aria-label="Scenario comparison: current vs recommended">
      {/* Savings banner */}
      <SavingsBanner
        dollarSavings={dollarSavings}
        reductionPercent={reductionPercent}
        workersSaved={workersSaved}
      />

      {/* Side-by-side columns */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3">
        <ScenarioColumn
          label="Current Plan"
          value={current.value}
          affectedWorkers={current.affectedWorkers}
          lostHours={current.lostHours}
          riskLevel={current.riskLevel}
        />
        <ScenarioColumn
          label="Recommended"
          value={recommended.value}
          affectedWorkers={recommended.affectedWorkers}
          lostHours={recommended.lostHours}
          riskLevel={recommended.riskLevel}
          isRecommended
        />
      </div>

      {/* Arrow connector visual hint */}
      <div className="flex items-center justify-center gap-2 my-2 text-xs text-slate-400">
        <span className="flex-1 h-px bg-slate-100" />
        <span>reschedule high-heat tasks</span>
        <span className="flex-1 h-px bg-slate-100" />
      </div>
    </section>
  );
}
