/**
 * useFortyGuard.ts
 * Hook for fetching the heat forecast from the FortyGuard endpoint.
 * Manages loading, error, and refetch state independently of HeatContext,
 * so components can use it for direct or isolated forecast queries.
 */

import { useState, useEffect, useCallback } from 'react';
import type { HeatForecast, SiteForecast } from '../types';
import { fetchForecast } from '../utils/api';

interface UseFortyGuardOptions {
  location?: string;
  date?: string;
  /** If false, do not fetch on mount. Call refetch() manually. */
  autoFetch?: boolean;
}

interface UseFortyGuardResult {
  forecast: HeatForecast | null;
  loading: boolean;
  error: string | null;
  /** Data source — 'fortyguard' | 'mock' | 'mock-fallback' */
  source: string | null;
  /** Refetch with the same or updated options */
  refetch: (opts?: { location?: string; date?: string }) => Promise<void>;
  /** Get the forecast for a specific site by ID */
  getSiteForecast: (siteId: string) => SiteForecast | null;
  /** Peak WBGT across all sites for the day */
  peakWbgt: number | null;
  /** Worst risk hour (highest WBGT) across all sites */
  peakHour: number | null;
}

export function useFortyGuard({
  location = 'Phoenix, AZ',
  date = 'tomorrow',
  autoFetch = true,
}: UseFortyGuardOptions = {}): UseFortyGuardResult {
  const [forecast, setForecast] = useState<HeatForecast | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refetch = useCallback(
    async (opts?: { location?: string; date?: string }) => {
      const loc = opts?.location ?? location;
      const dt = opts?.date ?? date;

      setLoading(true);
      setError(null);

      try {
        const data = await fetchForecast(loc, dt);
        setForecast(data);
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Failed to fetch forecast';
        setError(msg);
      } finally {
        setLoading(false);
      }
    },
    [location, date]
  );

  useEffect(() => {
    if (autoFetch) {
      refetch();
    }
  }, [autoFetch, refetch]);

  // Derived helpers
  const getSiteForecast = useCallback(
    (siteId: string): SiteForecast | null => {
      if (!forecast) return null;
      return forecast.siteForecasts.find((sf) => sf.siteId === siteId) ?? null;
    },
    [forecast]
  );

  const peakWbgt = forecast
    ? Math.max(
        ...forecast.siteForecasts.flatMap((sf) =>
          sf.hourlyForecast.map((h) => h.wbgt_c)
        )
      )
    : null;

  const peakHour = forecast
    ? (() => {
        let max = -Infinity;
        let hour = null as number | null;
        for (const sf of forecast.siteForecasts) {
          for (const h of sf.hourlyForecast) {
            if (h.wbgt_c > max) {
              max = h.wbgt_c;
              hour = h.hour;
            }
          }
        }
        return hour;
      })()
    : null;

  return {
    forecast,
    loading,
    error,
    source: forecast?.source ?? null,
    refetch,
    getSiteForecast,
    peakWbgt,
    peakHour,
  };
}

export default useFortyGuard;
