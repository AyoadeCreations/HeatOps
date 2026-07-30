const express = require('express');
const router = express.Router();

/**
 * GET /api/health
 * Health check endpoint — used by deployment platforms and smoke tests.
 */
router.get('/', (req, res) => {
  res.json({
    status: 'ok',
    service: 'heatops-backend',
    timestamp: new Date().toISOString(),
    uptime: Math.floor(process.uptime()),
    environment: process.env.NODE_ENV || 'development',
    fortyguard: process.env.FORTYGUARD_API_KEY ? 'configured' : 'mock-mode',
  });
});

module.exports = router;
