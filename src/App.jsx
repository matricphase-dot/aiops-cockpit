import ChaosMonitor from './components/ChaosMonitor';

export default function App() {
  return (
    <main className="min-h-screen bg-slate-950 px-4 py-10 text-slate-100">
      <div className="mx-auto max-w-5xl space-y-8">
        <header className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between border-b border-slate-800/80 pb-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-amber-400">
              LangGraph • Zero-Trust AI SRE
            </p>
            <h1 className="mt-1 text-3xl font-bold tracking-tight text-white">
              AIOps Cockpit
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              Autonomous Root-Cause Diagnostics &amp; Prompt Injection Firewall
            </p>
          </div>
          <span className="inline-flex w-fit items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-950/30 px-3 py-1 font-mono text-xs text-emerald-300">
            Firewall Active • /api/chat &amp; /api/diagnose
          </span>
        </header>

        <ChaosMonitor />
      </div>
    </main>
  );
}
