/**
 * ScheduleScreen.tsx — Task schedule table with risk badges
 * Boltshift reference: data table with status badges, sort, action column
 */

import { useHeat } from '../context/HeatContext';
import { wbgtToRiskLevel, riskLevelToBg } from '../utils/calculations';
import { formatCurrency, formatTimeWindow, formatWorkers } from '../utils/formatters';

const INTENSITY_COLOR: Record<string, string> = {
  high: 'text-heat-high', moderate: 'text-heat-moderate', low: 'text-slate-500',
};

export default function ScheduleScreen() {
  const { company, forecast, currentAnalysis, recommendedAnalysis, loadingCompany, loadingForecast, loadingAnalysis } = useHeat();
  const isLoading = loadingCompany || loadingForecast || loadingAnalysis;

  const rows = company?.tasks.map(task => {
    const site = company.sites.find(s => task.scheduledSites.includes(s.id));
    const sf = forecast?.siteForecasts.find(s => s.siteId === site?.id);
    const [startStr, endStr] = task.scheduledTime.split('-');
    const startHour = parseInt(startStr.split(':')[0], 10);
    const endHour = parseInt(endStr.split(':')[0], 10);
    const windowForecast = sf?.hourlyForecast.filter(h => h.hour >= startHour && h.hour < endHour) ?? [];
    const avgWbgt = windowForecast.length
      ? windowForecast.reduce((s, h) => s + h.wbgt_c, 0) / windowForecast.length : 0;
    const risk = wbgtToRiskLevel(avgWbgt);
    const currentExp = currentAnalysis?.analysis.exposureByTime.find(e => e.task === task.name);
    const recExp = recommendedAnalysis?.analysis.exposureByTime.find(e => e.task === task.name);
    const recFromAnalysis = currentAnalysis?.analysis.recommendations.find(r => r.task === task.name);
    return { task, site, avgWbgt, risk, currentExp, recExp, recFromAnalysis };
  }) ?? [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-display-sm text-slate-900">Schedule</h2>
          <p className="text-sm text-slate-500 mt-0.5">Task risk assessment · Tomorrow</p>
        </div>
        {/* Summary badge */}
        {!isLoading && currentAnalysis && (
          <div className="flex items-center gap-2 text-xs text-slate-500 bg-white border border-slate-100 rounded-lg px-3 py-2 shadow-card flex-shrink-0">
            <span className="w-2 h-2 rounded-full bg-heat-critical" />
            <span>{currentAnalysis.analysis.recommendations.length} tasks need rescheduling</span>
          </div>
        )}
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        {/* Desktop table */}
        <div className="hidden sm:block overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/60">
                <th className="text-left px-4 py-3 stat-label font-semibold">Task</th>
                <th className="text-left px-4 py-3 stat-label font-semibold">Site</th>
                <th className="text-left px-4 py-3 stat-label font-semibold">Scheduled</th>
                <th className="text-left px-4 py-3 stat-label font-semibold">Workers</th>
                <th className="text-left px-4 py-3 stat-label font-semibold">WBGT Risk</th>
                <th className="text-right px-4 py-3 stat-label font-semibold">Exposure</th>
                <th className="text-right px-4 py-3 stat-label font-semibold">Action</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                [1,2,3].map(i => (
                  <tr key={i} className="border-b border-slate-100">
                    {[1,2,3,4,5,6,7].map(j => (
                      <td key={j} className="px-4 py-3">
                        <div className="skeleton h-4 w-full rounded" />
                      </td>
                    ))}
                  </tr>
                ))
              ) : rows.map(({ task, site, avgWbgt, risk, currentExp, recFromAnalysis }) => (
                <tr key={task.id} className="border-b border-slate-100 hover:bg-slate-50/50 transition-colors">
                  <td className="px-4 py-3">
                    <p className="font-semibold text-slate-900">{task.name}</p>
                    <p className={`text-xs ${INTENSITY_COLOR[task.intensity]}`}>{task.intensity} intensity</p>
                  </td>
                  <td className="px-4 py-3 text-slate-600">{site?.name ?? '—'}</td>
                  <td className="px-4 py-3 text-slate-600 whitespace-nowrap">
                    {formatTimeWindow(task.scheduledTime)}
                  </td>
                  <td className="px-4 py-3 text-slate-600">{formatWorkers(site?.workerCount ?? 0)}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <span className={`badge ${riskLevelToBg(risk)}`}>{risk}</span>
                      <span className="text-xs text-slate-400">{avgWbgt.toFixed(1)}°C</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right">
                    {currentExp ? (
                      <div>
                        <p className="font-bold text-heat-high">{formatCurrency(currentExp.costExposure)}</p>
                        <p className="text-xs text-slate-400">{Math.round(currentExp.productivityLoss * 100)}% loss</p>
                      </div>
                    ) : <span className="text-xs text-slate-400">—</span>}
                  </td>
                  <td className="px-4 py-3 text-right">
                    {recFromAnalysis ? (
                      <div className="text-right">
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-success bg-success/10 px-2 py-1 rounded-lg">
                          ↓ Move to {recFromAnalysis.recommendedWindow}
                        </span>
                        <p className="text-xs text-success mt-0.5">saves {formatCurrency(recFromAnalysis.estimatedImpact.costSavings)}</p>
                      </div>
                    ) : (
                      <span className="text-xs text-heat-low font-semibold">✓ OK</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile card list */}
        <div className="sm:hidden divide-y divide-slate-100">
          {isLoading ? (
            [1,2,3].map(i => (
              <div key={i} className="p-4 animate-pulse space-y-2">
                <div className="skeleton h-4 w-36 rounded" />
                <div className="skeleton h-3 w-24 rounded" />
              </div>
            ))
          ) : rows.map(({ task, site, risk, currentExp, recFromAnalysis }) => (
            <div key={task.id} className="p-4 space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-semibold text-slate-900">{task.name}</p>
                  <p className="text-xs text-slate-500">{site?.name} · {formatTimeWindow(task.scheduledTime)}</p>
                </div>
                <span className={`badge ${riskLevelToBg(risk)} flex-shrink-0`}>{risk}</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-500">{formatWorkers(site?.workerCount ?? 0)}</span>
                {currentExp && <span className="font-bold text-heat-high">{formatCurrency(currentExp.costExposure)}</span>}
              </div>
              {recFromAnalysis && (
                <div className="text-xs font-semibold text-success bg-success/10 rounded-lg px-2 py-1">
                  ↓ Move to {recFromAnalysis.recommendedWindow} · saves {formatCurrency(recFromAnalysis.estimatedImpact.costSavings)}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
