/**
 * api.ts
 * Typed fetch wrappers for all HeatOps backend endpoints.
 *
 * Rule: backend returns structured decision data; frontend renders it.
 * Frontend never calculates final exposure or recommendations — only backend does.
 */

import type { Company, HeatForecast, AnalysisResult, Scenario } from '../types';

const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:5000';

// ─── HELPERS ──────────────────────────────────────────────────────────────────

async function get<T>(path: string): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) {
    const body = await res.text().catch(() => '');
    throw new Error(`GET ${path} → ${res.status} ${res.statusText}. ${body}`);
  }
  return res.json() as Promise<T>;
}

async function post<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) {
    const errorBody = await res.text().catch(() => '');
    throw new Error(`POST ${path} → ${res.status} ${res.statusText}. ${errorBody}`);
  }
  return res.json() as Promise<T>;
}

// ─── ENDPOINTS ────────────────────────────────────────────────────────────────

/**
 * Fetches Acme Construction company data (sites, tasks, labor rates).
 */
export async function fetchCompany(): Promise<Company> {
  return get<Company>('/api/operations/company');
}

/**
 * Fetches tomorrow's heat forecast for Phoenix sites.
 */
export async function fetchForecast(location = 'Phoenix, AZ', date = 'tomorrow'): Promise<HeatForecast> {
  return get<HeatForecast>(`/api/heat-forecast?location=${encodeURIComponent(location)}&date=${date}`);
}

/**
 * Runs full heat exposure analysis for a scenario.
 * @param companyId - e.g. 'acme-construction'
 * @param date - YYYY-MM-DD or 'tomorrow'
 * @param scenario - 'current' or 'recommended'
 */
export async function fetchAnalysis(
  companyId: string,
  date: string,
  scenario: Scenario
): Promise<AnalysisResult> {
  return post<AnalysisResult>('/api/operations/analyze', {
    companyId,
    date,
    scenario,
  });
}

/**
 * Health check — used to verify backend is reachable.
 */
export async function fetchHealth(): Promise<{ status: string; timestamp: string }> {
  return get('/api/health');
}
