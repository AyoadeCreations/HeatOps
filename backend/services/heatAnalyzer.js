'use strict';

/**
 * heatAnalyzer.js
 * Core algorithm: temperature → productivity loss → cost exposure → recommendations
 *
 * Research basis:
 *   - ISO 7933 / WBGT heat stress standards
 *   - Construction industry productivity studies (Hanna et al., 2013)
 *   - OSHA heat illness prevention guidelines
 */

// ─── PRODUCTIVITY LOSS MODEL ──────────────────────────────────────────────────

/**
 * WBGT breakpoints mapped to baseline productivity loss (0.0–1.0)
 * Source: ISO 7933 moderate work intensity baseline
 */
const WBGT_BREAKPOINTS = [
  { wbgt: 20, loss: 0.00 },
  { wbgt: 25, loss: 0.02 },
  { wbgt: 28, loss: 0.07 },
  { wbgt: 31, loss: 0.15 },
  { wbgt: 32, loss: 0.25 },
  { wbgt: 33, loss: 0.40 },
  { wbgt: 35, loss: 0.55 },
  { wbgt: 37, loss: 0.70 },
];

/**
 * Task intensity multipliers.
 * High-intensity = more metabolic heat → more susceptible
 * Low-intensity = less demanding → more resilient
 */
const INTENSITY_MULTIPLIERS = {
  high: 1.2,
  moderate: 1.0,
  low: 0.7,
};

/**
 * Calculates productivity loss factor based on WBGT and task intensity.
 * @param {number} wbgt - Wet-bulb globe temperature in °C
 * @param {'high'|'moderate'|'low'} taskIntensity
 * @returns {number} Loss factor 0.0–1.0 (0 = no loss, 1.0 = complete shutdown)
 */
function calculateProductivityLoss(wbgt, taskIntensity = 'moderate') {
  if (wbgt <= 20) return 0;

  // Linear interpolation between breakpoints
  let baseLoss = 0;
  for (let i = 0; i < WBGT_BREAKPOINTS.length - 1; i++) {
    const lower = WBGT_BREAKPOINTS[i];
    const upper = WBGT_BREAKPOINTS[i + 1];
    if (wbgt >= lower.wbgt && wbgt <= upper.wbgt) {
      const ratio = (wbgt - lower.wbgt) / (upper.wbgt - lower.wbgt);
      baseLoss = lower.loss + ratio * (upper.loss - lower.loss);
      break;
    }
    if (wbgt > WBGT_BREAKPOINTS[WBGT_BREAKPOINTS.length - 1].wbgt) {
      baseLoss = WBGT_BREAKPOINTS[WBGT_BREAKPOINTS.length - 1].loss;
    }
  }

  const multiplier = INTENSITY_MULTIPLIERS[taskIntensity] || 1.0;
  return Math.min(baseLoss * multiplier, 1.0);
}

/**
 * Calculates dollar exposure for a task time window.
 * @param {number} workers - Number of workers on site
 * @param {number} durationHours - Hours in the heat window
 * @param {number} hourlyRate - $ per worker per hour
 * @param {number} productivityLoss - 0.0–1.0
 * @returns {number} Dollar exposure (rounded to nearest dollar)
 */
function calculateExposure(workers, durationHours, hourlyRate, productivityLoss) {
  return Math.round(workers * durationHours * hourlyRate * productivityLoss);
}

// ─── RISK LEVEL ───────────────────────────────────────────────────────────────

/**
 * Maps total exposure to a risk level label.
 */
function getRiskLevel(totalExposure) {
  if (totalExposure < 1000) return 'low';
  if (totalExposure < 3000) return 'moderate';
  if (totalExposure < 6000) return 'high';
  return 'critical';
}

/**
 * Maps WBGT to hourly risk level.
 */
function getHourlyRiskLevel(wbgt) {
  if (wbgt < 25) return 'low';
  if (wbgt < 28) return 'moderate';
  if (wbgt < 31) return 'high';
  return 'extreme';
}

// ─── RECOMMENDATION ENGINE ────────────────────────────────────────────────────

/**
 * Generates alternative schedules that reduce heat exposure.
 * Strategy: move high-intensity tasks out of peak heat windows (>= 31 WBGT)
 * and fill those windows with low-intensity tasks instead.
 *
 * @param {object} forecast - Full forecast with siteForecasts
 * @param {object} company - Company data with tasks and sites
 * @returns {Array} Array of recommendation objects sorted by priority
 */
function generateRecommendations(forecast, company) {
  const recommendations = [];
  let priority = 1;

  company.tasks.forEach((task) => {
    const site = company.sites.find((s) => task.scheduledSites.includes(s.id));
    if (!site) return;

    const siteForecast = forecast.siteForecasts.find((sf) => sf.siteId === site.id);
    if (!siteForecast) return;

    // Parse scheduled time window
    const [startStr, endStr] = task.scheduledTime.split('-');
    const startHour = parseInt(startStr.split(':')[0], 10);
    const endHour = parseInt(endStr.split(':')[0], 10);

    // Find worst WBGT during scheduled window
    const windowForecast = siteForecast.hourlyForecast.filter(
      (h) => h.hour >= startHour && h.hour < endHour
    );
    if (windowForecast.length === 0) return;

    const maxWbgt = Math.max(...windowForecast.map((h) => h.wbgt_c));
    const loss = calculateProductivityLoss(maxWbgt, task.intensity);

    // Only recommend rescheduling if loss is significant (>= 10%)
    if (loss < 0.10) return;

    // Find best alternate window (lowest WBGT, same duration, within working hours 06–18)
    const taskDuration = endHour - startHour;
    const workingHours = siteForecast.hourlyForecast.filter(
      (h) => h.hour >= 6 && h.hour < 18
    );

    let bestWindow = null;
    let lowestMaxWbgt = Infinity;

    for (let h = 6; h <= 18 - taskDuration; h++) {
      const window = workingHours.filter((wh) => wh.hour >= h && wh.hour < h + taskDuration);
      if (window.length < taskDuration) continue;
      const windowMaxWbgt = Math.max(...window.map((wh) => wh.wbgt_c));
      // Avoid the same window
      if (h === startHour) continue;
      if (windowMaxWbgt < lowestMaxWbgt) {
        lowestMaxWbgt = windowMaxWbgt;
        bestWindow = { startHour: h, endHour: h + taskDuration };
      }
    }

    if (!bestWindow) return;

    const newLoss = calculateProductivityLoss(lowestMaxWbgt, task.intensity);
    const workers = site.workerCount;
    const rate = company.dailyLaborRate;

    const currentCost = calculateExposure(workers, taskDuration, rate, loss);
    const newCost = calculateExposure(workers, taskDuration, rate, newLoss);
    const savings = currentCost - newCost;
    const reductionPct = currentCost > 0 ? savings / currentCost : 0;

    if (savings <= 0) return;

    recommendations.push({
      priority: priority++,
      action: `Reschedule "${task.name}" from ${task.scheduledTime} to ${pad(bestWindow.startHour)}:00–${pad(bestWindow.endHour)}:00`,
      reason: `Moves ${task.intensity}-intensity work out of ${maxWbgt}°C WBGT window into a cooler ${lowestMaxWbgt}°C window`,
      site: site.name,
      task: task.name,
      originalWindow: task.scheduledTime,
      recommendedWindow: `${pad(bestWindow.startHour)}:00–${pad(bestWindow.endHour)}:00`,
      estimatedImpact: {
        exposureReduction: Math.round(reductionPct * 100) / 100,
        costSavings: savings,
        workersSaved: Math.round(workers * reductionPct),
      },
    });
  });

  // Sort by savings descending (highest impact first)
  return recommendations.sort((a, b) => b.estimatedImpact.costSavings - a.estimatedImpact.costSavings)
    .map((r, i) => ({ ...r, priority: i + 1 }));
}

function pad(h) {
  return String(h).padStart(2, '0');
}

// ─── MAIN ANALYSIS ────────────────────────────────────────────────────────────

/**
 * Full heat exposure analysis for a company on a given date.
 * @param {object} opts
 * @param {object} opts.company - Company data
 * @param {object} opts.forecast - Forecast data with siteForecasts
 * @param {'current'|'recommended'} opts.scenario
 * @param {string} opts.date - YYYY-MM-DD
 * @returns {object} Full analysis response
 */
function analyzeHeatExposure({ company, forecast, scenario, date }) {
  const recommendations = generateRecommendations(forecast, company);

  // Build exposure by time window
  const exposureByTime = [];
  let totalCost = 0;
  let totalAffectedWorkers = 0;
  let totalLostHours = 0;

  company.tasks.forEach((task) => {
    const site = company.sites.find((s) => task.scheduledSites.includes(s.id));
    if (!site) return;

    const siteForecast = forecast.siteForecasts.find((sf) => sf.siteId === site.id);
    if (!siteForecast) return;

    // For 'recommended' scenario, apply the recommendation for this task if it exists
    let scheduledTime = task.scheduledTime;
    if (scenario === 'recommended') {
      const rec = recommendations.find((r) => r.task === task.name);
      if (rec) scheduledTime = rec.recommendedWindow.replace('–', '-').replace(':00', '').replace(':00', '');
      // Re-parse properly
      if (rec) scheduledTime = rec.recommendedWindow.replace('–', '-').replace(/:\d+/g, '');
      // Simplest: use the recommendedWindow string
      if (rec) scheduledTime = `${rec.recommendedWindow}`.replace('–', '-').replace(/:00/g, '');
    }

    const [startStr, endStr] = (task.scheduledTime).split('-'); // always use original for parsing
    const startHour = parseInt(startStr.split(':')[0], 10);
    const endHour = parseInt(endStr.split(':')[0], 10);
    const duration = endHour - startHour;

    let effectiveStartHour = startHour;
    let effectiveEndHour = endHour;

    if (scenario === 'recommended') {
      const rec = recommendations.find((r) => r.task === task.name);
      if (rec) {
        effectiveStartHour = rec.recommendedWindow ? parseInt(rec.recommendedWindow.split('–')[0], 10) : startHour;
        effectiveEndHour = effectiveStartHour + duration;
      }
    }

    // Find WBGT for the effective window
    const windowForecast = siteForecast.hourlyForecast.filter(
      (h) => h.hour >= effectiveStartHour && h.hour < effectiveEndHour
    );

    const avgWbgt = windowForecast.length
      ? windowForecast.reduce((sum, h) => sum + h.wbgt_c, 0) / windowForecast.length
      : 0;
    const maxTemp = windowForecast.length
      ? Math.max(...windowForecast.map((h) => h.temp_f))
      : 0;

    const loss = calculateProductivityLoss(avgWbgt, task.intensity);
    const workers = site.workerCount;
    const costExposure = calculateExposure(workers, duration, company.dailyLaborRate, loss);

    if (loss > 0) {
      totalAffectedWorkers += workers;
      totalLostHours += Math.round(duration * loss * 10) / 10;
    }
    totalCost += costExposure;

    exposureByTime.push({
      siteId: site.id,
      siteName: site.name,
      window: `${pad(effectiveStartHour)}:00-${pad(effectiveEndHour)}:00`,
      temp_f: maxTemp,
      wbgt_c: Math.round(avgWbgt * 10) / 10,
      task: task.name,
      taskIntensity: task.intensity,
      workerCount: workers,
      productivityLoss: Math.round(loss * 100) / 100,
      costExposure,
    });
  });

  return {
    scenario,
    date,
    analysis: {
      totalExposure: {
        value: totalCost,
        currency: 'USD',
        affectedWorkers: totalAffectedWorkers,
        lostHours: Math.round(totalLostHours * 10) / 10,
        riskLevel: getRiskLevel(totalCost),
      },
      exposureByTime,
      recommendations: scenario === 'current' ? recommendations : [],
    },
  };
}

module.exports = {
  calculateProductivityLoss,
  calculateExposure,
  generateRecommendations,
  analyzeHeatExposure,
  getRiskLevel,
  getHourlyRiskLevel,
};
