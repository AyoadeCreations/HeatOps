/**
 * useOperations.ts
 * Hook for fetching and managing company/operations data.
 * Provides derived helpers: site lookup, task lookup, total worker count.
 */

import { useState, useEffect, useCallback } from 'react';
import type { Company, Site, Task } from '../types';
import { fetchCompany } from '../utils/api';

interface UseOperationsResult {
  company: Company | null;
  loading: boolean;
  error: string | null;
  /** Look up a site by its ID */
  getSite: (siteId: string) => Site | null;
  /** Look up a task by its ID */
  getTask: (taskId: string) => Task | null;
  /** Tasks scheduled for a specific site */
  getTasksForSite: (siteId: string) => Task[];
  /** Total worker count across all sites */
  totalWorkers: number;
  /** Hourly labor rate */
  dailyLaborRate: number;
  reload: () => Promise<void>;
}

export function useOperations(): UseOperationsResult {
  const [company, setCompany] = useState<Company | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchCompany();
      setCompany(data);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to load company data';
      setError(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // ─── Derived helpers ──────────────────────────────────────────────────────

  const getSite = useCallback(
    (siteId: string): Site | null => {
      if (!company) return null;
      return company.sites.find((s) => s.id === siteId) ?? null;
    },
    [company]
  );

  const getTask = useCallback(
    (taskId: string): Task | null => {
      if (!company) return null;
      return company.tasks.find((t) => t.id === taskId) ?? null;
    },
    [company]
  );

  const getTasksForSite = useCallback(
    (siteId: string): Task[] => {
      if (!company) return [];
      return company.tasks.filter((t) => t.scheduledSites.includes(siteId));
    },
    [company]
  );

  const totalWorkers = company?.sites.reduce((sum, s) => sum + s.workerCount, 0) ?? 0;
  const dailyLaborRate = company?.dailyLaborRate ?? 0;

  return {
    company,
    loading,
    error,
    getSite,
    getTask,
    getTasksForSite,
    totalWorkers,
    dailyLaborRate,
    reload: load,
  };
}

export default useOperations;
