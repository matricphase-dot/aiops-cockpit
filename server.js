const path = require('path');
const fs = require('fs');
const express = require('express');
const cors = require('cors');
const injectionFirewall = require('./middleware/injectionFirewall');
const simulateRouter = require('./routes/simulate');

const app = express();

app.use(cors());
app.use(express.json());

// Security Moat: scan POST /api/chat and POST /api/diagnose before route handlers
app.use(injectionFirewall);

// Chaos simulation endpoint (POST /api/simulate-outage)
app.use(simulateRouter);

// Health check
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'healthy', service: 'aiops-cockpit' });
});

// Mock LangGraph SRE chat endpoint (protected by injectionFirewall)
app.post('/api/chat', (req, res) => {
  const prompt = req.body?.prompt || req.body?.message || '';
  res.status(200).json({
    status: 'ok',
    reply: `LangGraph SRE acknowledged query: "${prompt}"`,
  });
});

// Mock LangGraph SRE diagnostics endpoint (protected by injectionFirewall)
app.post('/api/diagnose', (req, res) => {
  const prompt = req.body?.prompt || req.body?.query || '';
  res.status(200).json({
    status: 'ok',
    diagnosis: `Telemetry diagnostics completed for: "${prompt}"`,
  });
});

// Serve built Vite frontend in production if dist/ exists
const distDir = path.join(__dirname, 'dist');
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get(/^(?!\/api).*/, (req, res) => {
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

if (require.main === module) {
  const PORT = process.env.PORT || 3001;
  app.listen(PORT, () => {
    console.log(`AIOps Cockpit backend listening on http://localhost:${PORT}`);
  });
}

module.exports = app;
