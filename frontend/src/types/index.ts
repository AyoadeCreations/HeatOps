/**
 * types/index.ts
 * All TypeScript interfaces for HeatOps.
 * Backend API responses + frontend component props are typed here.
 */

// ─── RISK & HEAT ──────────────────────────────────────────────────────────────

export type RiskLevel = 'low' | 'moderate' | 'high' | 'critical';
export type ExtremeRisk = 'low' | 'moderate' | 'high' | 'extreme';
export type TaskIntensity = 'low' | 'moderate' | 'high';
export type Scenario = 'current' | 'recommended';

// ─── COMPANY & SITES ──────────────────────────────────────────────────────────

export interface Site {
  id: string;
  name: string;
  lat: number;
  lng: number;
  workerCount: number;
  location: string;
  description?: string;
}

export interface Task {
  id: string;
  name: string;
  intensity: TaskIntensity;
  minWorkers: number;
  duration: number;
  scheduledSites: string[];
  scheduledTime: string; // "HH:MM-HH:MM"
  description?: string;
}

export interface Company {
  id: string;
  name: string;
  workers: number;
  dailyLaborRate: number;
  sites: Site[];
  tasks: Task[];
}

// ─── FORECAST ─────────────────────────────────────────────────────────────────

export interface HourlyForecast {
  hour: number;
  temp_f: number;
  heat_index_f: number;
  wbgt_c: number;
  humidity_pct?: number;
  risk_level: ExtremeRisk;
  productivity_factor: number; // 0.0–1.0 (1.0 = full productivity)
}

export interface SiteForecast {
  siteId: string;
  siteName: string;
  date: string;
  hourlyForecast: HourlyForecast[];
}

export interface HeatForecast {
  location: string;
  date: string;
  source?: 'fortyguard' | 'mock' | 'mock-fallback';
  note?: string;
  siteForecasts: SiteForecast[];
}

// ─── ANALYSIS ─────────────────────────────────────────────────────────────────

export interface TotalExposure {
  value: number;
  currency: string;
  affectedWorkers: number;
  lostHours: number;
  riskLevel: RiskLevel;
}

export interface ExposureWindow {
  siteId: string;
  siteName: string;
  window: string;         // "12:00-15:00"
  temp_f: number;
  wbgt_c: number;
  task: string;
  taskIntensity: TaskIntensity;
  workerCount: number;
  productivityLoss: number; // 0.0–1.0
  costExposure: number;
}

export interface RecommendationImpact {
  exposureReduction: number; // 0.0–1.0 (e.g. 0.64 = 64% reduction)
  costSavings: number;       // $
  workersSaved: number;
}

export interface Recommendation {
  priority: number;
  action: string;
  reason: string;
  site?: string;
  task?: string;
  originalWindow?: string;
  recommendedWindow?: string;
  estimatedImpact: RecommendationImpact;
}

export interface HeatAnalysis {
  totalExposure: TotalExposure;
  exposureByTime: ExposureWindow[];
  recommendations: Recommendation[];
}

export interface AnalysisResult {
  scenario: Scenario;
  date: string;
  analysis: HeatAnalysis;
}

// ─── API REQUEST BODIES ───────────────────────────────────────────────────────

export interface AnalyzeRequest {
  companyId: string;
  date: string;
  scenario: Scenario;
}

// ─── COMPONENT PROPS ──────────────────────────────────────────────────────────

export interface HeatCostBlockProps {
  value: number;
  currency: string;
  affectedWorkers: number;
  lostHours: number;
  riskLevel: RiskLevel;
  changePercent?: number; // % vs. baseline, for trend display
  loading?: boolean;
}

export interface SiteCardProps {
  siteId: string;
  siteName: string;
  workerCount: number;
  location: string;
  hourlyForecast: HourlyForecast[];
  scheduledTasks: Task[];
  exposureWindows: ExposureWindow[];
}

export interface RecommendationCardProps {
  recommendation: Recommendation;
}

export interface ComparisonViewProps {
  currentAnalysis: AnalysisResult;
  recommendedAnalysis: AnalysisResult;
}

export interface DashboardProps {
  company: Company;
}
