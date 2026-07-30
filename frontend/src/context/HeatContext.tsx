/**
 * HeatContext.tsx
 * All HeatOps data state with guaranteed-fast loading.
 *
 * Strategy:
 *   1. Immediately render with embedded mock data (zero-latency).
 *   2. Concurrently try the real backend API (3s timeout).
 *   3. If API succeeds, swap in live data silently.
 *   4. If API fails, keep mock data — no error banner, no spinner.
 *
 * Result: dashboard is always usable within ~50ms of mount.
 */

import { createContext, useContext, useState, useCallback, useRef, type ReactNode } from 'react';
import type { Company, HeatForecast, AnalysisResult, Scenario } from '../types';
import { fetchCompany, fetchForecast, fetchAnalysis } from '../utils/api';
import { MOCK_COMPANY, getMockForecast, getMockAnalysis } from '../utils/mockFallback';

// ─── CONTEXT SHAPE ────────────────────────────────────────────────────────────

interface HeatContextType {
  company: Company | null;
  forecast: HeatForecast | null;
  currentAnalysis: AnalysisResult | null;
  recommendedAnalysis: AnalysisResult | null;
  activeScenario: Scenario;
  setActiveScenario: (s: Scenario) => void;
  loadingCompany: boolean;
  loadingForecast: boolean;
  loadingAnalysis: boolean;
  error: string | null;
  dataSource: 'live' | 'mock';
  loadAll: () => Promise<void>;
  reload: () => Promise<void>;
}

const HeatContext = createContext<HeatContextType | null>(null);

// ─── API TIMEOUT WRAPPER ──────────────────────────────────────────────────────
// 3 seconds max — if backend isn't responding, we already have mock data shown.

async function withTimeout<T>(promise: Promise<T>, ms = 3000): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) =>
      setTimeout(() => reject(new Error('API timeout')), ms)
    ),
  ]);
}

// ─── PROVIDER ─────────────────────────────────────────────────────────────────

export function HeatProvider({ children }: { children: ReactNode }) {
  // Boot with mock data immediately — UI renders on first frame
  const [company, setCompany] = useState<Company | null>(MOCK_COMPANY);
  const [forecast, setForecast] = useState<HeatForecast | null>(getMockForecast());
  const [currentAnalysis, setCurrentAnalysis] = useState<AnalysisResult | null>(getMockAnalysis('current'));
  const [recommendedAnalysis, setRecommendedAnalysis] = useState<AnalysisResult | null>(getMockAnalysis('recommended'));
  const [activeScenario, setActiveScenario] = useState<Scenario>('current');

  // These stay false for most of the lifecycle — mock data means we're never "loading"
  const [loadingCompany, setLoadingCompany] = useState(false);
  const [loadingForecast, setLoadingForecast] = useState(false);
  const [loadingAnalysis, setLoadingAnalysis] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dataSource, setDataSource] = useState<'live' | 'mock'>('mock');

  // Prevent concurrent loadAll calls
  const loadingRef = useRef(false);

  const loadAll = useCallback(async () => {
    if (loadingRef.current) return;
    loadingRef.current = true;
    setError(null);

    // Show subtle loading indicators while we try the API
    setLoadingCompany(true);
    setLoadingForecast(true);

    try {
      const [companyData, forecastData] = await Promise.all([
        withTimeout(fetchCompany()),
        withTimeout(fetchForecast()),
      ]);
      setCompany(companyData);
      setForecast(forecastData);
      setDataSource('live');
    } catch {
      // API unreachable — mock data already shown, nothing to do
      setDataSource('mock');
    } finally {
      setLoadingCompany(false);
      setLoadingForecast(false);
    }

    // Try live analysis
    setLoadingAnalysis(true);
    try {
      const [current, recommended] = await Promise.all([
        withTimeout(fetchAnalysis('acme-construction', 'tomorrow', 'current')),
        withTimeout(fetchAnalysis('acme-construction', 'tomorrow', 'recommended')),
      ]);
      setCurrentAnalysis(current);
      setRecommendedAnalysis(recommended);
      setDataSource('live');
    } catch {
      // Keep mock analysis — already displayed
    } finally {
      setLoadingAnalysis(false);
      loadingRef.current = false;
    }
  }, []);

  const reload = useCallback(async () => {
    // Reset to mock data immediately so there's no blank state
    setCompany(MOCK_COMPANY);
    setForecast(getMockForecast());
    setCurrentAnalysis(getMockAnalysis('current'));
    setRecommendedAnalysis(getMockAnalysis('recommended'));
    setDataSource('mock');
    loadingRef.current = false;
    await loadAll();
  }, [loadAll]);

  return (
    <HeatContext.Provider
      value={{
        company,
        forecast,
        currentAnalysis,
        recommendedAnalysis,
        activeScenario,
        setActiveScenario,
        loadingCompany,
        loadingForecast,
        loadingAnalysis,
        error,
        dataSource,
        loadAll,
        reload,
      }}
    >
      {children}
    </HeatContext.Provider>
  );
}

// ─── HOOK ─────────────────────────────────────────────────────────────────────

export function useHeat(): HeatContextType {
  const ctx = useContext(HeatContext);
  if (!ctx) throw new Error('useHeat must be used within a HeatProvider');
  return ctx;
}

export default HeatContext;
