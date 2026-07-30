const express = require('express');
const router = express.Router();
const { getTemperatureForecast } = require('../services/fortyguardClient');
const mockData = require('../data/mockData');

/**
 * GET /api/heat-forecast?location=Phoenix,AZ&date=tomorrow
 * Fetches heat forecast for a location and date.
 * Falls back to mock data if FortyGuard API is unavailable.
 */
router.get('/', async (req, res) => {
  try {
    const { location = 'Phoenix, AZ', date } = req.query;
    const targetDate = date === 'tomorrow' ? getTomorrowDate() : (date || getTomorrowDate());

    // Try real FortyGuard API first; fall back to mock
    let forecast;
    if (process.env.FORTYGUARD_API_KEY && process.env.FORTYGUARD_API_KEY !== 'your_fortyguard_api_key_here') {
      try {
        forecast = await getTemperatureForecast(33.4484, -112.0742, targetDate);
      } catch (apiErr) {
        console.warn('[FortyGuard] API error, falling back to mock data:', apiErr.message);
        forecast = mockData.getForecast(targetDate);
      }
    } else {
      forecast = mockData.getForecast(targetDate);
    }

    res.json({
      location,
      date: targetDate,
      source: forecast._source || 'mock',
      siteForecasts: forecast.siteForecasts,
    });
  } catch (err) {
    // Final fallback: return mock data with error info
    console.error('[FortyGuard] Route error:', err.message);
    const targetDate = getTomorrowDate();
    const fallback = mockData.getForecast(targetDate);
    res.json({
      location: req.query.location || 'Phoenix, AZ',
      date: targetDate,
      source: 'mock-fallback',
      note: "Couldn't fetch live forecast. Showing realistic Phoenix estimate.",
      siteForecasts: fallback.siteForecasts,
    });
  }
});

function getTomorrowDate() {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  return tomorrow.toISOString().split('T')[0];
}

module.exports = router;
