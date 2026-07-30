'use strict';

const axios = require('axios');

/**
 * fortyguardClient.js
 * Wrapper around the FortyGuard Temperature API.
 * Handles auth, request formatting, error handling, and response normalization.
 *
 * API docs: https://api.fortyguard.com/docs
 */

const BASE_URL = process.env.FORTYGUARD_BASE_URL || 'https://api.fortyguard.com';
const API_KEY = process.env.FORTYGUARD_API_KEY;

// Axios instance with shared config
const client = axios.create({
  baseURL: BASE_URL,
  timeout: 8000,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

// Attach API key to every request
client.interceptors.request.use((config) => {
  if (API_KEY) {
    config.headers['Authorization'] = `Bearer ${API_KEY}`;
  }
  return config;
});

/**
 * Fetches temperature and heat-stress forecast for a coordinate.
 *
 * @param {number} latitude
 * @param {number} longitude
 * @param {string} date - YYYY-MM-DD
 * @returns {object} Normalized forecast with siteForecasts array
 */
async function getTemperatureForecast(latitude, longitude, date) {
  const response = await client.get('/v1/heat-intelligence', {
    params: {
      lat: latitude,
      lng: longitude,
      date,
      units: 'imperial',
      include: 'wbgt,heat_index,hourly',
    },
  });

  return normalizeFortyGuardResponse(response.data, latitude, longitude);
}

/**
 * Fetches historical heat data for a coordinate range.
 * Optional — used for trend analysis.
 *
 * @param {number} latitude
 * @param {number} longitude
 * @param {{ start: string, end: string }} dateRange - YYYY-MM-DD strings
 * @returns {object[]} Array of daily summaries
 */
async function getHistoricalData(latitude, longitude, dateRange) {
  const response = await client.get('/v1/historical', {
    params: {
      lat: latitude,
      lng: longitude,
      start_date: dateRange.start,
      end_date: dateRange.end,
      units: 'imperial',
    },
  });
  return response.data;
}

/**
 * Normalizes FortyGuard API response into the shape HeatOps expects.
 * Adjust this mapping if FortyGuard updates their schema.
 */
function normalizeFortyGuardResponse(raw, lat, lng) {
  // Guard against unexpected response shape
  if (!raw || !raw.forecast) {
    throw new Error('Unexpected FortyGuard response shape');
  }

  const hourly = (raw.forecast.hourly || []).map((h) => ({
    hour: new Date(h.time).getHours(),
    temp_f: h.temperature_f,
    heat_index_f: h.heat_index_f || h.temperature_f,
    wbgt_c: h.wbgt_c || fahrenheitToWbgt(h.temperature_f, h.humidity_pct),
    risk_level: getHourlyRisk(h.wbgt_c || fahrenheitToWbgt(h.temperature_f, h.humidity_pct)),
    productivity_factor: 1 - calculateBaseLoss(h.wbgt_c || fahrenheitToWbgt(h.temperature_f, h.humidity_pct)),
  }));

  return {
    _source: 'fortyguard',
    siteForecasts: [
      {
        siteId: `${lat},${lng}`,
        siteName: raw.location?.name || `${lat}, ${lng}`,
        hourlyForecast: hourly,
      },
    ],
  };
}

// ─── HELPERS ─────────────────────────────────────────────────────────────────

/**
 * Rough WBGT estimate from °F and % humidity when API doesn't provide it directly.
 * Simplified: WBGT ≈ 0.567 × Tw + 0.393 × e - 3.94
 * Using Stull's simplified wet-bulb from T and RH.
 */
function fahrenheitToWbgt(tempF, humidity = 40) {
  const tempC = (tempF - 32) * (5 / 9);
  const tw = tempC * Math.atan(0.151977 * Math.sqrt(humidity + 8.313659))
    + Math.atan(tempC + humidity)
    - Math.atan(humidity - 1.676331)
    + 0.00391838 * Math.pow(humidity, 1.5) * Math.atan(0.023101 * humidity)
    - 4.686035;
  return Math.round((0.7 * tw + 0.2 * tempC + 0.1 * tempC) * 10) / 10;
}

function getHourlyRisk(wbgt) {
  if (wbgt < 25) return 'low';
  if (wbgt < 28) return 'moderate';
  if (wbgt < 31) return 'high';
  return 'extreme';
}

function calculateBaseLoss(wbgt) {
  if (wbgt <= 20) return 0;
  if (wbgt <= 25) return 0.02;
  if (wbgt <= 28) return 0.07;
  if (wbgt <= 31) return 0.15;
  if (wbgt <= 32) return 0.25;
  if (wbgt <= 33) return 0.40;
  return 0.55;
}

module.exports = {
  getTemperatureForecast,
  getHistoricalData,
};
