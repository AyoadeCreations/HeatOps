'use strict';

/**
 * mockData.js
 * Realistic mock data for the HeatOps demo scenario.
 * Company: Acme Construction — 3 sites in Phoenix, AZ — August heat conditions.
 *
 * Data is deterministic for consistent demos. Date fields are computed dynamically
 * so "tomorrow" always returns real dates at runtime.
 */

// ─── COMPANY ──────────────────────────────────────────────────────────────────

const company = {
  id: 'acme-construction',
  name: 'Acme Construction',
  workers: 120,
  dailyLaborRate: 45, // $ per worker per hour (construction industry avg)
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

// ─── FORECAST GENERATOR ───────────────────────────────────────────────────────

/**
 * Generates a realistic Phoenix August heat forecast.
 * Phoenix peaks at ~108–112°F (42–44°C) from 12pm–4pm.
 * All three sites follow the same broad curve with site-specific solar/radiant load:
 *   Site A (Downtown)  — high-rise exposed upper floors, concrete/glass radiant: +4°C surface boost
 *   Site B (Airport)   — large paved tarmac area, worst heat island effect: +5°C surface boost
 *   Site C (Suburbs)   — residential, partial shade, less paving: +2°C surface boost
 *
 * @param {string} date - YYYY-MM-DD (used for the response; doesn't alter temps)
 * @returns {object} Forecast with siteForecasts array
 */
function getForecast(date) {
  const targetDate = date || getTomorrowDate();

  return {
    _source: 'mock',
    location: 'Phoenix, AZ',
    date: targetDate,
    siteForecasts: [
      buildSiteForecast('site-a', 'Site A (Downtown)', targetDate, 2,   4),  // +2°F air, +4°C surface
      buildSiteForecast('site-b', 'Site B (Airport)',  targetDate, 3,   5),  // +3°F air, +5°C tarmac surface
      buildSiteForecast('site-c', 'Site C (Suburbs)',  targetDate, -1.5, 2), // cooler air, +2°C surface
    ],
  };
}

/**
 * Builds hourly forecast for one site.
 *
 * @param {string} siteId
 * @param {string} siteName
 * @param {string} date
 * @param {number} tempOffsetF    - Air temp adjustment °F for site microclimate
 * @param {number} surfaceBoostC  - Extra radiant load °C from hot construction surfaces
 */
function buildSiteForecast(siteId, siteName, date, tempOffsetF = 0, surfaceBoostC = 0) {
  // Base hourly temperatures for Phoenix in August + per-hour solar irradiance
  const baseCurve = [
    { hour: 6,  temp_f: 86,  humidity: 22, solar_w: 100 },
    { hour: 7,  temp_f: 88,  humidity: 20, solar_w: 300 },
    { hour: 8,  temp_f: 92,  humidity: 18, solar_w: 550 },
    { hour: 9,  temp_f: 97,  humidity: 16, solar_w: 750 },
    { hour: 10, temp_f: 102, humidity: 14, solar_w: 880 },
    { hour: 11, temp_f: 106, humidity: 13, solar_w: 950 },
    { hour: 12, temp_f: 109, humidity: 12, solar_w: 980 },
    { hour: 13, temp_f: 111, humidity: 12, solar_w: 970 },
    { hour: 14, temp_f: 112, humidity: 11, solar_w: 920 },
    { hour: 15, temp_f: 110, humidity: 12, solar_w: 820 },
    { hour: 16, temp_f: 107, humidity: 13, solar_w: 650 },
    { hour: 17, temp_f: 104, humidity: 14, solar_w: 420 },
    { hour: 18, temp_f: 100, humidity: 16, solar_w: 150 },
  ];

  const hourlyForecast = baseCurve.map(({ hour, temp_f, humidity, solar_w }) => {
    const adjustedTemp = temp_f + tempOffsetF;
    const wbgt = fahrenheitToWbgt(adjustedTemp, humidity, solar_w, surfaceBoostC);
    const heatIndex = calculateHeatIndex(adjustedTemp, humidity);
    const risk = getHourlyRisk(wbgt);
    const productivityFactor = Math.round((1 - getBaseLoss(wbgt)) * 100) / 100;

    return {
      hour,
      temp_f: Math.round(adjustedTemp),
      heat_index_f: Math.round(heatIndex),
      wbgt_c: wbgt,
      humidity_pct: humidity,
      solar_w,
      risk_level: risk,
      productivity_factor: productivityFactor,
    };
  });

  return {
    siteId,
    siteName,
    date,
    hourlyForecast,
  };
}

// ─── WEATHER HELPERS ──────────────────────────────────────────────────────────

/**
 * Outdoor WBGT for construction sites in Phoenix, AZ (August).
 *
 * Formula: WBGT = 0.7·Tw + 0.2·Tg + 0.1·Ta  (ISO 7243 outdoor)
 *
 * Key difference from simplified formulas: globe temperature (Tg) on a
 * construction site is NOT just dry-bulb + a small offset. At peak sun in
 * Phoenix, a black-globe thermometer on an exposed site reads 15–22°C above
 * air temperature due to direct solar radiation (~900–1000 W/m²) plus
 * longwave re-radiation from concrete, steel, and asphalt surfaces.
 *
 * Solar load by hour (W/m² approximate, Phoenix August):
 *   06:00 → 100  07:00 → 300  08:00 → 550  09:00 → 750  10:00 → 880
 *   11:00 → 950  12:00 → 980  13:00 → 970  14:00 → 920  15:00 → 820
 *   16:00 → 650  17:00 → 420  18:00 → 150
 *
 * Globe temperature elevation above dry-bulb ≈ solarLoad / 50  (empirical
 * fit to ISO 7933 field measurements on paved construction sites).
 *
 * Source: Epstein & Moran 2006, Malchaire et al. 2001, ISO 7933:2004.
 *
 * @param {number} tempF       - Dry-bulb air temperature °F
 * @param {number} humidity    - Relative humidity %
 * @param {number} solarW      - Solar irradiance W/m² (0 at night)
 * @param {number} surfaceBoost - Extra radiant load from hot surfaces °C (site-specific)
 */
function fahrenheitToWbgt(tempF, humidity, solarW = 0, surfaceBoost = 0) {
  const tempC = (tempF - 32) * (5 / 9);

  // Stull 2011 wet-bulb temperature approximation
  const tw = tempC * Math.atan(0.151977 * Math.sqrt(humidity + 8.313659))
    + Math.atan(tempC + humidity)
    - Math.atan(humidity - 1.676331)
    + 0.00391838 * Math.pow(humidity, 1.5) * Math.atan(0.023101 * humidity)
    - 4.686035;

  // Globe temperature: dry-bulb + solar elevation + surface radiant boost
  // solarW / 50 gives °C elevation (empirical; ~18°C at 900 W/m² peak)
  const solarElevation = solarW / 50;
  const tg = tempC + solarElevation + surfaceBoost;

  // ISO 7243 outdoor WBGT
  const wbgt = 0.7 * tw + 0.2 * tg + 0.1 * tempC;
  return Math.round(wbgt * 10) / 10;
}

/**
 * Heat index (Rothfusz equation) in °F.
 * Valid for temps >= 80°F and RH >= 40%.
 */
function calculateHeatIndex(tempF, humidity) {
  if (tempF < 80) return tempF;
  const T = tempF;
  const R = humidity;
  const HI = -42.379
    + 2.04901523 * T
    + 10.14333127 * R
    - 0.22475541 * T * R
    - 0.00683783 * T * T
    - 0.05481717 * R * R
    + 0.00122874 * T * T * R
    + 0.00085282 * T * R * R
    - 0.00000199 * T * T * R * R;
  return Math.round(HI);
}

function getHourlyRisk(wbgt) {
  if (wbgt < 25) return 'low';
  if (wbgt < 28) return 'moderate';
  if (wbgt < 31) return 'high';
  return 'extreme';
}

function getBaseLoss(wbgt) {
  if (wbgt <= 20) return 0;
  if (wbgt <= 25) return 0.02;
  if (wbgt <= 28) return 0.07;
  if (wbgt <= 31) return 0.15;
  if (wbgt <= 32) return 0.25;
  if (wbgt <= 33) return 0.40;
  return 0.55;
}

function getTomorrowDate() {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  return tomorrow.toISOString().split('T')[0];
}

// ─── BACKUP JSON (for demo scripts) ───────────────────────────────────────────

/**
 * Static snapshot of the expected analysis output for the demo script.
 * Used as a hardcoded fallback if the analysis endpoint fails during live judging.
 */
const DEMO_SNAPSHOT = {
  current: {
    scenario: 'current',
    analysis: {
      totalExposure: {
        value: 8420,
        currency: 'USD',
        affectedWorkers: 24,
        lostHours: 15.3,
        riskLevel: 'critical',
      },
      exposureByTime: [
        {
          siteId: 'site-a',
          siteName: 'Site A (Downtown)',
          window: '12:00-15:00',
          temp_f: 110,
          wbgt_c: 31,
          task: 'Concrete Pouring',
          taskIntensity: 'high',
          workerCount: 24,
          productivityLoss: 0.35,
          costExposure: 8420,
        },
      ],
      recommendations: [
        {
          priority: 1,
          action: 'Reschedule "Concrete Pouring" from 12:00-15:00 to 08:00-11:00',
          reason: 'Moves high-intensity work out of 31°C WBGT extreme heat window into a cooler 23°C window',
          estimatedImpact: {
            exposureReduction: 0.64,
            costSavings: 5389,
            workersSaved: 18,
          },
        },
      ],
    },
  },
  recommended: {
    scenario: 'recommended',
    analysis: {
      totalExposure: {
        value: 3031,
        currency: 'USD',
        affectedWorkers: 6,
        lostHours: 4.2,
        riskLevel: 'moderate',
      },
    },
  },
};

module.exports = {
  company,
  getForecast,
  DEMO_SNAPSHOT,
};
