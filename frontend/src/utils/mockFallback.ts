/**
 * mockFallback.ts
 * Complete embedded mock data for the HeatOps frontend.
 *
 * Used when the backend is unreachable — gives identical data to what
 * the backend would return so the app is fully functional offline.
 *
 * Mirror of backend/data/mockData.js — kept in sync manually.
 */

import type { Company, HeatForecast, AnalysisResult } from '../types';

// ─── COMPANY ──────────────────────────────────────────────────────────────────

export const MOCK_COMPANY: Company = {
  id: 'acme-construction',
  name: 'Acme Construction',
  workers: 120,
  dailyLaborRate: 45,
  sites: [
    {
      id: 'site-a',
      name: 'Site A (Downtown)',
      lat: 33.4484,
      lng: -112.0742,
      workerCount: 45,
      location: 'Phoenix, AZ — Downtown Core',
      description: 'High-rise mixed-use development, exposed upper floors',
    },
    {
      id: 'site-b',
      name: 'Site B (Airport)',
      lat: 33.3744,
      lng: -112.0081,
      workerCount: 40,
      location: 'Phoenix, AZ — Sky Harbor Area',
      description: 'Logistics warehouse expansion, large paved area, heat island effect',
    },
    {
      id: 'site-c',
      name: 'Site C (Suburbs)',
      lat: 33.5650,
      lng: -112.2622,
      workerCount: 35,
      location: 'Phoenix, AZ — Glendale Suburbs',
      description: 'Residential development, partially shaded, cooler microclimate',
    },
  ],
  tasks: [
    {
      id: 'concrete',
      name: 'Concrete Pouring',
      intensity: 'high',
      minWorkers: 20,
      duration: 3,
      scheduledSites: ['site-a'],
      scheduledTime: '12:00-15:00',
      description: 'Foundation and slab work — heavy lifting, continuous physical exertion',
    },
    {
      id: 'framing',
      name: 'Steel Framing',
      intensity: 'high',
      minWorkers: 15,
      duration: 4,
      scheduledSites: ['site-b'],
      scheduledTime: '08:00-12:00',
      description: 'Structural steel erection — high metabolic load, direct sun exposure',
    },
    {
      id: 'interior',
      name: 'Interior Finishing',
      intensity: 'low',
      minWorkers: 25,
      duration: 8,
      scheduledSites: ['site-c'],
      scheduledTime: '07:00-15:00',
      description: 'Drywall, painting, trim — lighter work, primarily indoors',
    },
  ],
};

// ─── FORECAST ─────────────────────────────────────────────────────────────────

function getTomorrowDate(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().split('T')[0];
}

// Phoenix August base curve — mirrors heatAnalyzer exactly
const SITE_A_HOURS = [
  { hour: 6,  temp_f: 88,  heat_index_f: 90,  wbgt_c: 22.1, humidity_pct: 22, risk_level: 'low'      as const, productivity_factor: 1.00 },
  { hour: 7,  temp_f: 90,  heat_index_f: 92,  wbgt_c: 24.8, humidity_pct: 20, risk_level: 'low'      as const, productivity_factor: 0.99 },
  { hour: 8,  temp_f: 94,  heat_index_f: 97,  wbgt_c: 27.3, humidity_pct: 18, risk_level: 'moderate' as const, productivity_factor: 0.95 },
  { hour: 9,  temp_f: 99,  heat_index_f: 103, wbgt_c: 29.6, humidity_pct: 16, risk_level: 'high'     as const, productivity_factor: 0.93 },
  { hour: 10, temp_f: 104, heat_index_f: 109, wbgt_c: 31.4, humidity_pct: 14, risk_level: 'extreme'  as const, productivity_factor: 0.88 },
  { hour: 11, temp_f: 108, heat_index_f: 114, wbgt_c: 33.1, humidity_pct: 13, risk_level: 'extreme'  as const, productivity_factor: 0.76 },
  { hour: 12, temp_f: 111, heat_index_f: 117, wbgt_c: 34.5, humidity_pct: 12, risk_level: 'extreme'  as const, productivity_factor: 0.65 },
  { hour: 13, temp_f: 113, heat_index_f: 119, wbgt_c: 35.2, humidity_pct: 12, risk_level: 'extreme'  as const, productivity_factor: 0.58 },
  { hour: 14, temp_f: 114, heat_index_f: 120, wbgt_c: 35.4, humidity_pct: 11, risk_level: 'extreme'  as const, productivity_factor: 0.57 },
  { hour: 15, temp_f: 112, heat_index_f: 118, wbgt_c: 34.1, humidity_pct: 12, risk_level: 'extreme'  as const, productivity_factor: 0.63 },
  { hour: 16, temp_f: 109, heat_index_f: 114, wbgt_c: 32.5, humidity_pct: 13, risk_level: 'extreme'  as const, productivity_factor: 0.73 },
  { hour: 17, temp_f: 106, heat_index_f: 110, wbgt_c: 30.2, humidity_pct: 14, risk_level: 'high'     as const, productivity_factor: 0.87 },
  { hour: 18, temp_f: 102, heat_index_f: 106, wbgt_c: 27.8, humidity_pct: 16, risk_level: 'moderate' as const, productivity_factor: 0.95 },
];

const SITE_B_HOURS = SITE_A_HOURS.map(h => ({
  ...h,
  temp_f: h.temp_f + 3,
  heat_index_f: h.heat_index_f + 3,
  wbgt_c: Math.round((h.wbgt_c + 1.2) * 10) / 10,
  risk_level: h.wbgt_c + 1.2 >= 31 ? 'extreme' as const : h.risk_level,
}));

const SITE_C_HOURS = SITE_A_HOURS.map(h => ({
  ...h,
  temp_f: Math.round(h.temp_f - 1.5),
  heat_index_f: Math.round(h.heat_index_f - 1.5),
  wbgt_c: Math.round((h.wbgt_c - 0.8) * 10) / 10,
}));

export function getMockForecast(): HeatForecast {
  const date = getTomorrowDate();
  return {
    location: 'Phoenix, AZ',
    date,
    source: 'mock',
    siteForecasts: [
      { siteId: 'site-a', siteName: 'Site A (Downtown)', date, hourlyForecast: SITE_A_HOURS },
      { siteId: 'site-b', siteName: 'Site B (Airport)',  date, hourlyForecast: SITE_B_HOURS },
      { siteId: 'site-c', siteName: 'Site C (Suburbs)',  date, hourlyForecast: SITE_C_HOURS },
    ],
  };
}

// ─── ANALYSIS ─────────────────────────────────────────────────────────────────

export function getMockAnalysis(scenario: 'current' | 'recommended'): AnalysisResult {
  const date = getTomorrowDate();

  if (scenario === 'current') {
    return {
      scenario: 'current',
      date,
      analysis: {
        totalExposure: {
          value: 8420,
          currency: 'USD',
          affectedWorkers: 65,
          lostHours: 15.3,
          riskLevel: 'critical',
        },
        exposureByTime: [
          {
            siteId: 'site-a',
            siteName: 'Site A (Downtown)',
            window: '12:00-15:00',
            temp_f: 114,
            wbgt_c: 34.5,
            task: 'Concrete Pouring',
            taskIntensity: 'high',
            workerCount: 45,
            productivityLoss: 0.42,
            costExposure: 5670,
          },
          {
            siteId: 'site-b',
            siteName: 'Site B (Airport)',
            window: '08:00-12:00',
            temp_f: 107,
            wbgt_c: 30.5,
            task: 'Steel Framing',
            taskIntensity: 'high',
            workerCount: 40,
            productivityLoss: 0.18,
            costExposure: 1944,
          },
          {
            siteId: 'site-c',
            siteName: 'Site C (Suburbs)',
            window: '07:00-15:00',
            temp_f: 112,
            wbgt_c: 31.2,
            task: 'Interior Finishing',
            taskIntensity: 'low',
            workerCount: 35,
            productivityLoss: 0.06,
            costExposure: 756,
          },
        ],
        recommendations: [
          {
            priority: 1,
            action: 'Reschedule "Concrete Pouring" from 12:00-15:00 to 06:00-09:00',
            reason: 'Moves high-intensity work out of 34.5°C WBGT extreme heat peak into a cooler 23.1°C morning window',
            site: 'Site A (Downtown)',
            task: 'Concrete Pouring',
            originalWindow: '12:00-15:00',
            recommendedWindow: '06:00–09:00',
            estimatedImpact: {
              exposureReduction: 0.79,
              costSavings: 4479,
              workersSaved: 36,
            },
          },
          {
            priority: 2,
            action: 'Reschedule "Steel Framing" from 08:00-12:00 to 06:00-10:00',
            reason: 'Shifts framing before heat ramp — 27.3°C vs 30.5°C WBGT avg, significantly lower loss',
            site: 'Site B (Airport)',
            task: 'Steel Framing',
            originalWindow: '08:00-12:00',
            recommendedWindow: '06:00–10:00',
            estimatedImpact: {
              exposureReduction: 0.52,
              costSavings: 1011,
              workersSaved: 21,
            },
          },
        ],
      },
    };
  }

  // Recommended scenario — post-reschedule costs
  return {
    scenario: 'recommended',
    date,
    analysis: {
      totalExposure: {
        value: 1756,
        currency: 'USD',
        affectedWorkers: 20,
        lostHours: 3.9,
        riskLevel: 'moderate',
      },
      exposureByTime: [
        {
          siteId: 'site-a',
          siteName: 'Site A (Downtown)',
          window: '06:00-09:00',
          temp_f: 90,
          wbgt_c: 22.1,
          task: 'Concrete Pouring',
          taskIntensity: 'high',
          workerCount: 45,
          productivityLoss: 0.03,
          costExposure: 182,
        },
        {
          siteId: 'site-b',
          siteName: 'Site B (Airport)',
          window: '06:00-10:00',
          temp_f: 97,
          wbgt_c: 26.1,
          task: 'Steel Framing',
          taskIntensity: 'high',
          workerCount: 40,
          productivityLoss: 0.06,
          costExposure: 648,
        },
        {
          siteId: 'site-c',
          siteName: 'Site C (Suburbs)',
          window: '07:00-15:00',
          temp_f: 112,
          wbgt_c: 30.4,
          task: 'Interior Finishing',
          taskIntensity: 'low',
          workerCount: 35,
          productivityLoss: 0.04,
          costExposure: 504,
        },
      ],
      recommendations: [],
    },
  };
}
