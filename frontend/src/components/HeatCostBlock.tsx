/**
 * HeatCostBlock.tsx
 * Hero metric component — displays total heat exposure cost with risk badge.
 * Used at the top of the dashboard for the "this is what's at stake" moment.
 */

import type { HeatCostBlockProps, RiskLevel } from '../types';
import { splitCurrency, formatWorkers, formatHours, formatRiskLevel } from '../utils/formatters';
import { riskLevelToBg } from '../utils/calculations';

// ─── SUBCOMPONENTS ────────────────────────────────────────────────────────────

/**
 * Skeleton placeholder while loading.
 */
function HeatCostBlockSkeleton() {
  return (
    <div className="card p-6 space-y-4 animate-pulse" aria-busy="true" aria-label="Loading cost data">
      <div className="flex items-start justify-between">
        <div className="space-y-2">
          <div className="skeleton h-3 w-28 rounded" />
          <div className="skeleton h-12 w-40 rounded" />
        </div>
        <div className="skeleton h-6 w-20 rounded" />
      </div>
      <div className="flex gap-4">
        <div className="skeleton h-4 w-24 rounded" />
        <div className="skeleton h-4 w-24 rounded" />
      </div>
    </div>
  );
}

/**
 * Risk badge — color coded by level.
 */
function RiskBadge({ risk }: { risk: RiskLevel }) {
  const colorClass = riskLevelToBg(risk);
  const label = formatRiskLevel(risk);

  // Icon per risk level
  const icons: Record<RiskLevel, string> = {
    low:      '✓',
    moderate: '⚠',
    high:     '⚠',
    critical: '🔴',
  };

  return (
    <span className={`badge ${colorClass} text-xs`} role="status" aria-label={`Risk level: ${label}`}>
      <span aria-hidden="true">{icons[risk]}</span>
      {label} Risk
    </span>
  );
}

// ─── MAIN COMPONENT ───────────────────────────────────────────────────────────

export default function HeatCostBlock({
  value,
  affectedWorkers,
  lostHours,
  riskLevel,
  changePercent,
  loading = false,
}: HeatCostBlockProps) {
  if (loading) return <HeatCostBlockSkeleton />;

  const { symbol, value: formattedValue } = splitCurrency(value);

  // Color the big number by risk level
  const amountColor: Record<RiskLevel, string> = {
    low:      'text-heat-low',
    moderate: 'text-heat-moderate',
    high:     'text-heat-high',
    critical: 'text-heat-critical',
  };

  return (
    <div className="card p-6 space-y-4">
      {/* Top row: label + badge */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="stat-label mb-1">Heat Exposure Cost</p>
          {/* Big dollar figure — clamps from 2rem on mobile to 3rem on desktop */}
          <div
            className={`tabular-nums font-bold leading-none ${amountColor[riskLevel]}`}
            style={{ fontSize: 'clamp(2rem, 6vw, 3rem)', letterSpacing: '-0.03em' }}
            aria-label={`Heat exposure cost: ${symbol}${formattedValue}`}
          >
            <span className="text-2xl align-top mt-1 inline-block mr-0.5 opacity-70">{symbol}</span>
            {formattedValue}
          </div>
        </div>

        <RiskBadge risk={riskLevel} />
      </div>

      {/* Stat row: workers + hours */}
      <div className="flex flex-wrap gap-x-5 gap-y-1 pt-1 border-t border-slate-100">
        <div>
          <p className="stat-label">Affected</p>
          <p className="stat-value">{formatWorkers(affectedWorkers)}</p>
        </div>
        <div>
          <p className="stat-label">Lost Hours</p>
          <p className="stat-value">{formatHours(lostHours)}</p>
        </div>

        {changePercent !== undefined && (
          <div className="ml-auto">
            <p className="stat-label">vs. current</p>
            <p className={`stat-value font-bold ${changePercent < 0 ? 'text-success' : 'text-heat-high'}`}>
              {changePercent < 0 ? '↓' : '↑'} {Math.abs(changePercent)}%
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
