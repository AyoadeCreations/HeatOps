const express = require('express');
const cors = require('cors');
require('dotenv').config();

const healthRouter = require('./routes/health');
const operationsRouter = require('./routes/operations');
const fortyguardRouter = require('./routes/fortyguard');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
  origin: process.env.NODE_ENV === 'production'
    ? process.env.FRONTEND_URL
    : ['http://localhost:3000', 'http://localhost:5173'],
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));
app.use(express.json());

// Routes
app.use('/api/health', healthRouter);
app.use('/api/operations', operationsRouter);
app.use('/api/heat-forecast', fortyguardRouter);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found', path: req.originalUrl });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('[Error]', err.message);
  res.status(500).json({
    error: 'Internal server error',
    message: process.env.NODE_ENV === 'development' ? err.message : 'Something went wrong',
  });
});

app.listen(PORT, () => {
  console.log(`[HeatOps] Server running on http://localhost:${PORT}`);
  console.log(`[HeatOps] Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`[HeatOps] FortyGuard API: ${process.env.FORTYGUARD_API_KEY ? 'configured' : 'using mock data'}`);
});

module.exports = app;
