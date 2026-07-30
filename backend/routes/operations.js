const express = require('express');
const router = express.Router();
const mockData = require('../data/mockData');
const { analyzeHeatExposure } = require('../services/heatAnalyzer');

/**
 * GET /api/operations/company
 * Returns the demo company (Acme Construction) with sites and tasks.
 */
router.get('/company', (req, res) => {
  try {
    res.json(mockData.company);
  } catch (err) {
    res.status(500).json({ error: 'Failed to load company data', message: err.message });
  }
});

/**
 * POST /api/operations/analyze
 * Analyzes heat exposure for a given scenario.
 *
 * Body:
 *   { companyId: string, date: string, scenario: 'current' | 'recommended' }
 *
 * Response: Full heat analysis with total exposure, breakdown, and recommendations.
 */
router.post('/analyze', async (req, res) => {
  try {
    const { companyId = 'acme-construction', date, scenario = 'current' } = req.body;

    // Validate scenario
    if (!['current', 'recommended'].includes(scenario)) {
      return res.status(400).json({ error: 'scenario must be "current" or "recommended"' });
    }

    // Always resolve to a real YYYY-MM-DD — never echo 'tomorrow' back to frontend
    const targetDate = (!date || date === 'tomorrow') ? getTomorrowDate() : date;
    const forecast = mockData.getForecast(targetDate);
    const company = mockData.company;

    const analysis = analyzeHeatExposure({
      company,
      forecast,
      scenario,
      date: targetDate,
    });

    res.json(analysis);
  } catch (err) {
    res.status(500).json({ error: 'Analysis failed', message: err.message });
  }
});

/**
 * Returns tomorrow's date as YYYY-MM-DD string.
 */
function getTomorrowDate() {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  return tomorrow.toISOString().split('T')[0];
}

module.exports = router;
