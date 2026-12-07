const express = require('express');

const router = express.Router();

/**
 * Simulates a deterministic LangGraph multi-node diagnostic workflow:
 *   [telemetry_ingest] -> [root_cause_agent] -> [remediation_pr_generator]
 */
function runMockLangGraphPipeline() {
  const traceId = `lg-trace-${Date.now()}`;

  const state = {
    trace_id: traceId,
    target_node: 'prod-db-01',
    telemetry_snapshot: {
      cpu_utilization_pct: 99.4,
      active_connections: 412,
      slow_query_ms: 8420,
    },
    steps: [
      {
        node: 'telemetry_ingest',
        status: 'completed',
        summary: 'Ingested Prometheus spike alert for prod-db-01 (CPU 99.4%).',
      },
      {
        node: 'root_cause_agent',
        status: 'completed',
        summary: "Identified full sequential scan on 'users' table missing index on lookup column.",
      },
      {
        node: 'remediation_pr_generator',
        status: 'completed',
        summary: 'Generated non-blocking CONCURRENTLY index migration PR #42.',
      },
    ],
  };

  return {
    status: 'incident_detected',
    server: 'prod-db-01',
    issue: 'CPU spiked to 99% due to an unindexed query.',
    ai_diagnosis:
      "LangGraph Agent identified a missing index on the 'users' table. Generated a Git Pull Request to add the index safely.",
    git_pr_url: 'https://github.com/aditya-mehra/aiops-cockpit/pull/42',
    agent_trace: state,
  };
}

/**
 * POST /api/simulate-outage
 * Triggers a simulated production incident and returns the LangGraph SRE diagnosis.
 */
router.post('/api/simulate-outage', (req, res) => {
  try {
    const diagnosisPayload = runMockLangGraphPipeline();
    return res.status(200).json(diagnosisPayload);
  } catch (err) {
    console.error(`[${new Date().toISOString()}] [CHAOS SIMULATOR ERROR]`, err);
    return res.status(500).json({
      error: 'Failed to execute chaos simulation pipeline.',
    });
  }
});

module.exports = router;
