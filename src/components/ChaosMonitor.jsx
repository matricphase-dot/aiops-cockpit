import { useEffect, useState } from 'react';

const THINKING_PHASES = [
  'Ingesting cluster telemetry & CPU metrics...',
  'LangGraph Agent analyzing slow query execution plans...',
  'Synthesizing zero-downtime migration & opening Git PR...',
];

const THINKING_DURATION_MS = 3000;

export default function ChaosMonitor() {
  const [isSimulating, setIsSimulating] = useState(false);
  const [phaseIndex, setPhaseIndex] = useState(0);
  const [incident, setIncident] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!isSimulating) return undefined;

    const abortController = new AbortController();
    setPhaseIndex(0);

    const phaseInterval = setInterval(() => {
      setPhaseIndex((prev) =>
        prev < THINKING_PHASES.length - 1 ? prev + 1 : prev
      );
    }, 1000);

    const simulationTimer = setTimeout(async () => {
      try {
        const response = await fetch('/api/simulate-outage', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: abortController.signal,
        });

        if (!response.ok) {
          throw new Error(`Simulation endpoint returned HTTP ${response.status}`);
        }

        const data = await response.json();
        setIncident(data);
        setError(null);
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError(err.message || 'Unable to reach AIOps simulation backend.');
        }
      } finally {
        clearInterval(phaseInterval);
        setIsSimulating(false);
      }
    }, THINKING_DURATION_MS);

    return () => {
      clearTimeout(simulationTimer);
      clearInterval(phaseInterval);
      abortController.abort();
    };
  }, [isSimulating]);

  const handleTriggerChaos = () => {
    if (isSimulating) return;
    setIncident(null);
    setError(null);
    setIsSimulating(true);
  };

  return (
    <section className="w-full max-w-3xl mx-auto rounded-2xl border border-slate-800 bg-slate-950/95 p-6 text-slate-100 shadow-2xl shadow-black/60 backdrop-blur">
      {/* Header Bar */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-800/80 pb-5">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="relative flex h-2.5 w-2.5">
              <span
                className={`absolute inline-flex h-full w-full rounded-full opacity-75 ${
                  incident
                    ? 'animate-ping bg-red-500'
                    : isSimulating
                    ? 'animate-ping bg-amber-400'
                    : 'bg-emerald-400'
                }`}
              />
              <span
                className={`relative inline-flex h-2.5 w-2.5 rounded-full ${
                  incident
                    ? 'bg-red-500'
                    : isSimulating
                    ? 'bg-amber-400'
                    : 'bg-emerald-500'
                }`}
              />
            </span>
            <span className="text-xs font-semibold uppercase tracking-widest text-slate-400">
              Autonomous SRE Chaos Engine
            </span>
          </div>
          <h2 className="mt-1 text-xl font-bold tracking-tight text-white">
            Production Fault Injection &amp; Self-Healing
          </h2>
        </div>

        <button
          type="button"
          onClick={handleTriggerChaos}
          disabled={isSimulating}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-red-600 via-red-500 to-amber-500 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-red-900/40 transition-all hover:brightness-110 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
        >
          {isSimulating ? '⏳ LangGraph Agent Thinking...' : '🚨 Simulate Production Outage'}
        </button>
      </div>

      {/* 3-Second AI Thinking State */}
      {isSimulating && (
        <div className="mt-6 rounded-xl border border-amber-500/40 bg-amber-950/20 p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-amber-300">
              LangGraph Diagnostic Pipeline Active
            </span>
            <span className="font-mono text-xs text-amber-400">
              Step {phaseIndex + 1} / {THINKING_PHASES.length}
            </span>
          </div>
          <p className="mt-2.5 font-mono text-sm text-amber-100">
            {THINKING_PHASES[phaseIndex]}
          </p>
          <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full rounded-full bg-gradient-to-r from-amber-500 to-red-500 transition-all duration-700"
              style={{
                width: `${((phaseIndex + 1) / THINKING_PHASES.length) * 100}%`,
              }}
            />
          </div>
        </div>
      )}

      {/* Error State */}
      {error && !isSimulating && (
        <div
          role="alert"
          className="mt-6 rounded-xl border border-red-500/50 bg-red-950/30 p-4 text-sm text-red-200"
        >
          <span className="font-semibold text-red-400">Telemetry Error: </span>
          {error}
        </div>
      )}

      {/* Incident Alert Card */}
      {incident && !isSimulating && (
        <article
          aria-live="assertive"
          className="mt-6 overflow-hidden rounded-xl border border-red-500/60 bg-gradient-to-b from-red-950/40 via-slate-900/95 to-slate-950 shadow-lg shadow-red-950/30"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-red-500/30 bg-red-950/50 px-5 py-3">
            <div className="flex items-center gap-2.5">
              <span className="rounded-md bg-red-500/20 px-2.5 py-0.5 font-mono text-xs font-bold uppercase tracking-wider text-red-300 ring-1 ring-inset ring-red-500/50">
                P1 CRITICAL • {incident.status}
              </span>
              <span className="font-mono text-sm font-semibold text-amber-300">
                Host: {incident.server}
              </span>
            </div>
            <span className="font-mono text-xs text-slate-400">
              Auto-Remediation Ready
            </span>
          </div>

          <div className="space-y-4 p-5">
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-red-400">
                Detected Anomaly
              </h3>
              <p className="mt-1 text-base font-medium text-white">
                {incident.issue}
              </p>
            </div>

            <div className="rounded-lg border border-amber-500/30 bg-amber-950/20 p-4">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-amber-400">
                LangGraph AI Diagnosis &amp; Action
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-200">
                {incident.ai_diagnosis}
              </p>
            </div>

            <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between">
              <span className="text-xs text-slate-400">
                Human-in-the-loop approval required before production merge
              </span>
              <a
                href={incident.git_pr_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-amber-400/50 bg-amber-500/15 px-4 py-2 text-sm font-semibold text-amber-300 transition hover:bg-amber-500/25 hover:text-amber-200"
              >
                <span>Review Automated Fix PR</span>
                <span aria-hidden="true">↗</span>
              </a>
            </div>
          </div>
        </article>
      )}

      {/* Idle State */}
      {!isSimulating && !incident && !error && (
        <div className="mt-6 rounded-xl border border-dashed border-slate-800 bg-slate-900/40 p-6 text-center text-sm text-slate-400">
          All systems nominal on <span className="font-mono text-slate-300">prod-db-01</span>.
          Click <span className="font-semibold text-slate-200">Simulate Production Outage</span> to
          benchmark autonomous root-cause triage.
        </div>
      )}
    </section>
  );
}
