/**
 * SiteCard.tsx — minimal 3-row design.
 *
 * Row 1: Header — site name, worker count, one-line status
 * Row 2: Chart  — hourly WBGT bars + 31°C threshold line
 * Row 3: Tasks  — ⚠/✓ icon, name, time, cost
 */

import type { SiteCardProps, HourlyForecast, ExtremeRisk } from '../types';
import {
  formatTempF,
  formatWbgt,
  formatWorkers,
  formatHour,
  formatCurrency,
} from '../utils/formatters';
import { wbgtToRiskLevel, riskLevelToDot, riskLevelToBg } from '../utils/calculations';

const DANGER_WBGT = 31;
const DAY_START = 6;
const DAY_END = 18;

// ─── ROW 2: CHART + THRESHOLD ─────────────────────────────────────────────────

function HeatChart({ hourlyForecast }: { hourlyForecast: HourlyForecast[] }) {
  const hours = hourlyForecast.filter((h) => h.hour >= DAY_START && h.hour <= DAY_END);
  const maxWbgt = Math.max(...hours.map((h) => h.wbgt_c), DANGER_WBGT + 2);
  const thresholdPct = (DANGER_WBGT / maxWbgt) * 100;

  const barColor: Record<ExtremeRisk, string> = {
    low:      'bg-heat-low',
    moderate: 'bg-heat-moderate',
    high:     'bg-heat-high',
    extreme:  'bg-heat-extreme',
  };

  return (
    <div className="space-y-1">
      <div className="relative h-10">
        {/* Threshold line */}
        <div
          className="absolute left-0 right-0 z-10 pointer-events-none"
          style={{ bottom: `${thresholdPct}%` }}
        >
          <div className="w-full border-t-2 border-dashed border-heat-extreme/60" />
          <span
            className="absolute right-0 -top-3.5 text-heat-extreme bg-white px-0.5 leading-none"
            style={{ fontSize: '8px', fontWeight: 700 }}
          >
            31°C stop ↑
          </span>
        </div>
        {/* Bars */}
        <div className="absolute inset-0 flex items-end gap-px">
          {hours.map((h) => {
            const risk = wbgtToRiskLevel(h.wbgt_c);
            const heightPct = (h.wbgt_c / maxWbgt) * 100;
            return (
              <div
                key={h.hour}
                className="flex-1 flex flex-col justify-end h-full group relative"
              >
                <div
                  className={`w-full rounded-sm ${barColor[risk]}`}
                  style={{ height: `${heightPct}%`, minHeight: '3px' }}
                />
                <div className="absolute bottom-full mb-1 left-1/2 -translate-x-1/2 bg-slate-900 text-white rounded px-1.5 py-1 whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none z-20 transition-opacity" style={{ fontSize: '10px' }}>
                  {formatHour(h.hour)}: {formatTempF(h.temp_f)} · {formatWbgt(h.wbgt_c)}
                </div>
              </div>
            );
          })}
        </div>
      </div>
      {/* Hour labels */}
      <div className="flex gap-px">
        {hours.map((h, i) => (
          <div key={h.hour} className="flex-1 text-center text-slate-400" style={{ fontSize: '8px' }}>
            {i % 3 === 0 ? formatHour(h.hour) : ''}
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── MAIN COMPONENT ───────────────────────────────────────────────────────────

export default function SiteCard({
  siteName,
  workerCount,
  hourlyForecast,
  scheduledTasks,
  exposureWindows,
}: SiteCardProps) {
  const peakForecast = hourlyForecast.reduce(
    (p, c) => (c.wbgt_c > p.wbgt_c ? c : p),
    hourlyForecast[0]
  );
  const peakRisk = wbgtToRiskLevel(peakForecast?.wbgt_c ?? 0);
  const dotColor = riskLevelToDot(peakRisk);
  const badgeColor = riskLevelToBg(peakRisk);

  // Danger hours set
  const dangerSet = new Set(
    hourlyForecast
      .filter((h) => h.hour >= DAY_START && h.hour <= DAY_END && h.wbgt_c >= DANGER_WBGT)
      .map((h) => h.hour)
  );

  // Is task in danger zone?
  function taskInDanger(window: string) {
    const [s, e] = window.split('-');
    const sh = parseInt(s.split(':')[0], 10);
    const eh = parseInt(e.split(':')[0], 10);
    return Array.from({ length: eh - sh }, (_, i) => sh + i).some((h) => dangerSet.has(h));
  }

  // Status message for header — one line
  const dangerCount = dangerSet.size;
  let statusMsg: string;
  let statusColor: string;
  if (peakForecast && peakForecast.wbgt_c >= DANGER_WBGT) {
    statusMsg = `${dangerCount}h extreme heat today · ${peakForecast.wbgt_c.toFixed(1)}°C peak WBGT`;
    statusColor = 'text-heat-extreme';
  } else if (peakForecast && peakForecast.wbgt_c >= 28) {
    statusMsg = `${peakForecast.wbgt_c.toFixed(1)}°C peak WBGT · monitor closely`;
    statusColor = 'text-heat-high';
  } else {
    statusMsg = `Safe conditions today · ${peakForecast?.wbgt_c.toFixed(1)}°C peak`;
    statusColor = 'text-heat-low';
  }

  return (
    <article className="card overflow-hidden" aria-label={`${siteName} site conditions`}>

      {/* ROW 1 — Header */}
      <div className="px-4 pt-4 pb-3 border-b border-slate-100">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className={`w-2 h-2 rounded-full flex-shrink-0 ${dotColor}`} aria-hidden="true" />
              <h3 className="font-semibold text-slate-900 text-sm truncate">{siteName}</h3>
            </div>
            <p className={`text-xs mt-0.5 ml-4 font-medium ${statusColor}`}>{statusMsg}</p>
          </div>
          <div className="text-right flex-shrink-0">
            <p className="text-xs text-slate-500">{formatWorkers(workerCount)}</p>
            <span className={`badge ${badgeColor} mt-0.5`}>{peakRisk}</span>
          </div>
        </div>
      </div>

      {/* ROW 2 — Chart */}
      <div className="px-4 py-3 border-b border-slate-100">
        <HeatChart hourlyForecast={hourlyForecast} />
      </div>

      {/* ROW 3 — Tasks */}
      <div className="px-4 py-3">
        {exposureWindows.length > 0 ? (
          <div className="space-y-2">
            {exposureWindows.map((ew) => {
              const inDanger = taskInDanger(ew.window);
              return (
                <div key={ew.task} className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className={`text-sm flex-shrink-0 ${inDanger ? 'text-heat-extreme' : 'text-heat-low'}`}>
                      {inDanger ? '⚠' : '✓'}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-800 truncate">{ew.task}</p>
                      <p className="text-xs text-slate-400">{ew.window}</p>
                    </div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    {ew.costExposure > 0 ? (
                      <>
                        <p className="text-sm font-bold text-heat-high">{formatCurrency(ew.costExposure)}</p>
                        <p className="text-xs text-slate-400">{Math.round(ew.productivityLoss * 100)}% loss</p>
                      </>
                    ) : (
                      <p className="text-xs font-semibold text-heat-low">No cost</p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : scheduledTasks.length > 0 ? (
          <div className="space-y-1">
            {scheduledTasks.map((t) => (
              <div key={t.id} className="flex items-center justify-between">
                <span className="text-sm text-slate-700">{t.name}</span>
                <span className="text-xs text-slate-400">{t.scheduledTime}</span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-slate-400 italic">No tasks scheduled.</p>
        )}
      </div>
    </article>
  );
}
