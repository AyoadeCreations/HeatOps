/**
 * RecommendationCard.tsx
 * Displays a single AI recommendation with action, reason, and estimated savings.
 * Priority badge + clear action/savings hierarchy.
 */

import type { RecommendationCardProps } from '../types';
import { formatCurrency, formatPercent, formatWorkers } from '../utils/formatters';

// ─── PRIORITY BADGE ───────────────────────────────────────────────────────────

function PriorityBadge({ priority }: { priority: number }) {
  const colors = [
    'bg-heat-critical/10 text-heat-critical border border-heat-critical/20',  // 1 — critical
    'bg-heat-high/10 text-heat-high border border-heat-high/20',              // 2 — high
    'bg-heat-moderate/10 text-heat-moderate border border-heat-moderate/20',  // 3+
  ];
  const colorClass = colors[Math.min(priority - 1, colors.length - 1)];
  return (
    <span
      className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold flex-shrink-0 ${colorClass}`}
      aria-label={`Priority ${priority}`}
    >
      {priority}
    </span>
  );
}

// ─── SAVINGS PILL ─────────────────────────────────────────────────────────────

function SavingsPill({ savings }: { savings: number }) {
  if (savings <= 0) return null;
  return (
    <span
      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-success/10 text-success text-xs font-semibold"
      aria-label={`Save ${formatCurrency(savings)}`}
    >
      ↓ Save {formatCurrency(savings)}
    </span>
  );
}

// ─── MAIN COMPONENT ───────────────────────────────────────────────────────────

export default function RecommendationCard({ recommendation }: RecommendationCardProps) {
  const { priority, action, reason, site, estimatedImpact } = recommendation;
  const { costSavings, exposureReduction, workersSaved } = estimatedImpact;

  return (
    <article
      className="card p-4 hover:shadow-panel transition-shadow duration-200"
      aria-label={`Recommendation ${priority}: ${action}`}
    >
      {/* Top row: priority + savings pill */}
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-center gap-2.5">
          <PriorityBadge priority={priority} />
          <span className="text-xs font-medium text-slate-500 uppercase tracking-wide">
            Recommendation {priority}
          </span>
        </div>
        <SavingsPill savings={costSavings} />
      </div>

      {/* Action — the "what to do" */}
      <p className="text-sm font-semibold text-slate-900 mb-1.5 leading-snug">
        {action}
      </p>

      {/* Site tag */}
      {site && (
        <p className="text-xs text-primary font-medium mb-2">
          📍 {site}
        </p>
      )}

      {/* Reason — the "why" */}
      <p className="text-xs text-slate-600 leading-relaxed mb-3">
        {reason}
      </p>

      {/* Impact stats */}
      <div className="flex flex-wrap gap-x-4 gap-y-1 pt-3 border-t border-slate-100">
        <div>
          <p className="stat-label">Exposure Reduction</p>
          <p className="stat-value text-success">{formatPercent(exposureReduction)}</p>
        </div>
        <div>
          <p className="stat-label">Cost Savings</p>
          <p className="stat-value text-success font-bold">{formatCurrency(costSavings)}</p>
        </div>
        <div>
          <p className="stat-label">Workers Protected</p>
          <p className="stat-value">{formatWorkers(workersSaved)}</p>
        </div>
      </div>
    </article>
  );
}
