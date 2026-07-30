/**
 * calculations.ts
 * Client-side heat math used for display and chart rendering.
 * Backend is the source of truth for final cost figures.
 * These utilities are used for derived UI values (chart bars, risk colors, etc.)
 */

import type { RiskLevel, ExtremeRisk, TaskIntensity } from '../types';

// ─── PRODUCTIVITY LOSS ────────────────────────────────────────────────────────

const WBGT_BREAKPOINTS: Array<{ wbgt: number; loss: number }> = [
  { wbgt: 20, loss: 0.00 },
  { wbgt: 25, loss: 0.02 },
  { wbgt: 28, loss: 0.07 },
  { wbgt: 31, loss: 0.15 },
  { wbgt: 32, loss: 0.25 },
  { wbgt: 33, loss: 0.40 },
  { wbgt: 35, loss: 0.55 },
  { wbgt: 37, loss: 0.70 },
];

const INTENSITY_MULTIPLIERS: Record<TaskIntensity, number> = {
  high: 1.2,
  moderate: 1.0,
  low: 0.7,
};

/**
 * Calculate productivity loss for a given WBGT and task intensity.
 * Mirrors the backend algorithm for client-side display.
 *
 * @returns 0.0–1.0 (0 = no loss, 1.0 = full shutdown)
 */
export function calculateProductivityLoss(wbgt: number, intensity: TaskIntensity = 'moderate'): number {
  if (wbgt <= 20) return 0;

  let baseLoss = 0;
  for (let i = 0; i < WBGT_BREAKPOINTS.length - 1; i++) {
    const lower = WBGT_BREAKPOINTS[i];
    const upper = WBGT_BREAKPOINTS[i + 1];
    if (wbgt >= lower.wbgt && wbgt <= upper.wbgt) {
      const ratio = (wbgt - lower.wbgt) / (upper.wbgt - lower.wbgt);
      baseLoss = lower.loss + ratio * (upper.loss - lower.loss);
      break;
    }
  }
  if (wbgt > WBGT_BREAKPOINTS[WBGT_BREAKPOINTS.length - 1].wbgt) {
    baseLoss = WBGT_BREAKPOINTS[WBGT_BREAKPOINTS.length - 1].loss;
  }

  const multiplier = INTENSITY_MULTIPLIERS[intensity];
  return Math.min(baseLoss * multiplier, 1.0);
}

/**
 * Exposure cost for a single window.
 */
export function calculateExposure(
  workers: number,
  durationHours: number,
  hourlyRate: number,
  productivityLoss: number
): number {
  return Math.round(workers * durationHours * hourlyRate * productivityLoss);
}

// ─── RISK CLASSIFICATION ──────────────────────────────────────────────────────

/**
 * Maps total dollar exposure to a risk level.
 */
export function exposureToRiskLevel(totalExposure: number): RiskLevel {
  if (totalExposure < 1000) return 'low';
  if (totalExposure < 3000) return 'moderate';
  if (totalExposure < 6000) return 'high';
  return 'critical';
}

/**
 * Maps WBGT to hourly risk level (used for timeline color coding).
 */
export function wbgtToRiskLevel(wbgt: number): ExtremeRisk {
  if (wbgt < 25) return 'low';
  if (wbgt < 28) return 'moderate';
  if (wbgt < 31) return 'high';
  return 'extreme';
}

/**
 * Maps risk level to a Tailwind color class.
 */
export function riskLevelToColor(risk: RiskLevel | ExtremeRisk): string {
  const map: Record<string, string> = {
    low:      'text-heat-low',
    moderate: 'text-heat-moderate',
    high:     'text-heat-high',
    critical: 'text-heat-critical',
    extreme:  'text-heat-extreme',
  };
  return map[risk] ?? 'text-slate-500';
}

/**
 * Maps risk level to a background color class (for badges).
 */
export function riskLevelToBg(risk: RiskLevel | ExtremeRisk): string {
  const map: Record<string, string> = {
    low:      'bg-heat-low/10 text-heat-low',
    moderate: 'bg-heat-moderate/10 text-heat-moderate',
    high:     'bg-heat-high/10 text-heat-high',
    critical: 'bg-heat-critical/10 text-heat-critical',
    extreme:  'bg-heat-extreme/10 text-heat-extreme',
  };
  return map[risk] ?? 'bg-slate-100 text-slate-500';
}

/**
 * Risk dot color (for timeline dots).
 */
export function riskLevelToDot(risk: RiskLevel | ExtremeRisk): string {
  const map: Record<string, string> = {
    low:      'bg-heat-low',
    moderate: 'bg-heat-moderate',
    high:     'bg-heat-high',
    critical: 'bg-heat-critical',
    extreme:  'bg-heat-extreme',
  };
  return map[risk] ?? 'bg-slate-400';
}

// ─── SAVINGS CALCULATION ──────────────────────────────────────────────────────

/**
 * Calculate savings between current and recommended scenarios.
 */
export function calculateSavings(currentCost: number, recommendedCost: number) {
  const savings = currentCost - recommendedCost;
  const reductionPct = currentCost > 0 ? savings / currentCost : 0;
  return {
    dollarSavings: Math.max(0, savings),
    reductionPercent: Math.round(reductionPct * 100),
  };
}
