/**
 * MapScreen.tsx — Sites map with colored WBGT pins
 * Oripio/dark weather reference: map + location pins + side panel
 */

import { useHeat } from '../context/HeatContext';
import { wbgtToRiskLevel, riskLevelToBg } from '../utils/calculations';
import { formatTempF, formatWbgt, formatWorkers } from '../utils/formatters';

const MAP_BOUNDS = { minLat: 33.3, maxLat: 33.65, minLng: -112.35, maxLng: -111.95 };

function latLngToPercent(lat: number, lng: number) {
  const x = ((lng - MAP_BOUNDS.minLng) / (MAP_BOUNDS.maxLng - MAP_BOUNDS.minLng)) * 100;
  const y = ((MAP_BOUNDS.maxLat - lat) / (MAP_BOUNDS.maxLat - MAP_BOUNDS.minLat)) * 100;
  return { x, y };
}

const PIN_COLORS: Record<string, string> = {
  low: '#2DCC71', moderate: '#F39C12', high: '#E67E22', extreme: '#E74C3C',
};

export default function MapScreen() {
  const { company, forecast, loadingCompany, loadingForecast } = useHeat();
  const isLoading = loadingCompany || loadingForecast;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-4">
      <div>
        <h2 className="text-display-sm text-slate-900">Sites Map</h2>
        <p className="text-sm text-slate-500 mt-0.5">Real-time WBGT conditions · Phoenix, AZ</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Map */}
        <div className="lg:col-span-2 card overflow-hidden" style={{ minHeight: 400 }}>
          <div className="relative w-full bg-gradient-to-br from-sky-100 via-teal-50 to-blue-100" style={{ minHeight: 400 }}>
            {[25, 50, 75].map(p => (
              <div key={p}>
                <div className="absolute top-0 bottom-0 border-l border-slate-200/40" style={{ left: `${p}%` }} />
                <div className="absolute left-0 right-0 border-t border-slate-200/40" style={{ top: `${p}%` }} />
              </div>
            ))}

            <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm rounded-lg px-3 py-1.5 shadow-sm flex items-center gap-1.5">
              <span aria-hidden="true">📍</span>
              <span className="text-xs font-semibold text-slate-700">Phoenix Metro, AZ</span>
            </div>

            {!isLoading && company && forecast && company.sites.map(site => {
              const sf = forecast.siteForecasts.find(s => s.siteId === site.id);
              const peakWbgt = sf ? Math.max(...sf.hourlyForecast.map(h => h.wbgt_c)) : 0;
              const peakTemp = sf ? Math.max(...sf.hourlyForecast.map(h => h.temp_f)) : 0;
              const risk = wbgtToRiskLevel(peakWbgt);
              const color = PIN_COLORS[risk] ?? '#607D8B';
              const { x, y } = latLngToPercent(site.lat, site.lng);

              return (
                <div key={site.id} className="absolute -translate-x-1/2 -translate-y-full group cursor-pointer z-10"
                  style={{ left: `${x}%`, top: `${y}%` }}>
                  {/* Hover callout */}
                  <div className="absolute bottom-full mb-1 left-1/2 -translate-x-1/2 bg-white rounded-xl shadow-elevated p-3 w-44 opacity-0 group-hover:opacity-100 pointer-events-none z-20 transition-opacity">
                    <p className="font-semibold text-slate-900 text-xs">{site.name}</p>
                    <p className="text-xs text-slate-500">{formatWorkers(site.workerCount)}</p>
                    <p className="text-xs font-bold mt-1" style={{ color }}>{peakWbgt.toFixed(1)}°C WBGT · {formatTempF(peakTemp)}</p>
                    <span className={`badge ${riskLevelToBg(risk)} mt-1`}>{risk} peak</span>
                  </div>
                  {/* Pin */}
                  <div className="flex flex-col items-center">
                    {risk === 'extreme' && (
                      <div className="absolute w-10 h-10 rounded-full animate-ping opacity-25" style={{ backgroundColor: color }} />
                    )}
                    <div className="w-10 h-10 rounded-full flex items-center justify-center shadow-elevated border-2 border-white font-bold text-white text-xs relative"
                      style={{ backgroundColor: color }}>
                      {peakWbgt.toFixed(0)}°
                    </div>
                    <div className="w-0.5 h-2" style={{ backgroundColor: color }} />
                    <div className="bg-white/90 rounded px-1.5 py-0.5 shadow-sm">
                      <p className="font-semibold text-slate-700 whitespace-nowrap" style={{ fontSize: '9px' }}>
                        {site.name.split('(')[0].trim()}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}

            {isLoading && (
              <div className="absolute inset-0 bg-white/60 flex items-center justify-center">
                <div className="w-6 h-6 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
              </div>
            )}
          </div>
        </div>

        {/* Side panel */}
        <div className="space-y-3">
          <p className="stat-label">Site Conditions</p>
          {isLoading ? (
            [1,2,3].map(i => <div key={i} className="card p-4 animate-pulse"><div className="skeleton h-16 rounded" /></div>)
          ) : company && forecast ? (
            company.sites.map(site => {
              const sf = forecast.siteForecasts.find(s => s.siteId === site.id);
              const peak = sf?.hourlyForecast.reduce((p, c) => c.wbgt_c > p.wbgt_c ? c : p, sf.hourlyForecast[0]);
              const risk = wbgtToRiskLevel(peak?.wbgt_c ?? 0);
              const color = PIN_COLORS[risk];
              return (
                <div key={site.id} className="card p-4 hover:shadow-panel transition-shadow">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full flex-shrink-0 mt-0.5" style={{ backgroundColor: color }} />
                      <div>
                        <p className="font-semibold text-slate-900 text-sm">{site.name}</p>
                        <p className="text-xs text-slate-500">{formatWorkers(site.workerCount)}</p>
                      </div>
                    </div>
                    <span className={`badge ${riskLevelToBg(risk)}`}>{risk}</span>
                  </div>
                  {peak && (
                    <div className="mt-2 flex items-center gap-3">
                      <span className="text-lg font-bold" style={{ color }}>{formatTempF(peak.temp_f)}</span>
                      <span className="text-xs text-slate-500">{formatWbgt(peak.wbgt_c)} peak</span>
                    </div>
                  )}
                </div>
              );
            })
          ) : null}

          {/* Legend */}
          <div className="card p-3 space-y-1.5">
            <p className="stat-label">Risk Levels</p>
            {Object.entries(PIN_COLORS).map(([level, color]) => (
              <div key={level} className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: color }} />
                <span className="text-xs text-slate-600 capitalize">{level}</span>
                <span className="text-xs text-slate-400 ml-auto">
                  {level === 'extreme' ? '≥31°C' : level === 'high' ? '28–31°C' : level === 'moderate' ? '25–28°C' : '<25°C'}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
