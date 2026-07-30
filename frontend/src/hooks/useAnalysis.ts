/**
 * useAnalysis.ts
 * Hook for fetching heat exposure analysis for both scenarios.
 * Fetches current and recommended in parallel and exposes derived savings metrics.
 */

import { useState, useEffect, useCallback } from 'react';
import type { AnalysisResult, Scenario } from '../types';
import { fetchAnalysis } from '../utils/api';
import { calculateSavings } from '../utils/calculations';

interface UseAnalysisOptions {
  companyId?: string;
  date?: string;
  autoFetch?: boolean;
}

interface SavingsResult {
  dollarSavings: number;
  reductionPercent: number;
}

interface UseAnalysisResult {
  currentAnalysis: AnalysisResult | null;
  recommendedAnalysis: AnalysisResult | null;
  loading: boolean;
  error: string | null;
  /** Savings computed from current vs recommended */
  savings: SavingsResult | null;
  /** Active scenario for UI toggle */
  activeScenario: Scenario;
  setActiveScenario: (s: Scenario) => void;
  /** Analysis for the currently selected scenario */
  activeAnalysis: AnalysisResult | null;
  reload: (opts?: { companyId?: string; date?: string }) => Promise<void>;
}

export function useAnalysis({
  companyId = 'acme-construction',
  date = 'tomorrow',
  autoFetch = true,
}: UseAnalysisOptions = {}): UseAnalysisResult {
  const [currentAnalysis, setCurrentAnalysis] = useState<AnalysisResult | null>(null);
  const [recommendedAnalysis, setRecommendedAnalysis] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeScenario, setActiveScenario] = useState<Scenario>('current');

  const load = useCallback(
    async (opts?: { companyId?: string; date?: string }) => {
      const cid = opts?.companyId ?? companyId;
      const dt = opts?.date ?? date;

      setLoading(true);
      setError(null);

      try {
        const [current, recommended] = await Promise.all([
          fetchAnalysis(cid, dt, 'current'),
          fetchAnalysis(cid, dt, 'recommended'),
        ]);
        setCurrentAnalysis(current);
        setRecommendedAnalysis(recommended);
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Analysis failed';
        setError(msg);
      } finally {
        setLoading(false);
      }
    },
    [companyId, date]
  );

  useEffect(() => {
    if (autoFetch) {
      load();
    }
  }, [autoFetch, load]);

  // ─── Derived savings ──────────────────────────────────────────────────────

  const savings: SavingsResult | null =
    currentAnalysis && recommendedAnalysis
      ? calculateSavings(
          currentAnalysis.analysis.totalExposure.value,
          recommendedAnalysis.analysis.totalExposure.value
        )
      : null;

  const activeAnalysis =
    activeScenario === 'current' ? currentAnalysis : recommendedAnalysis;

  return {
    currentAnalysis,
    recommendedAnalysis,
    loading,
    error,
    savings,
    activeScenario,
    setActiveScenario,
    activeAnalysis,
    reload: load,
  };
}

export default useAnalysis;
