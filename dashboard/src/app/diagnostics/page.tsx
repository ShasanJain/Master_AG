'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { HealthSection, type HealthTelemetryData } from '../telemetry/HealthSection';

type DiagnosticResult = {
  status: 'OK' | 'NOT_CONFIGURED' | 'UNKNOWN' | 'ERROR';
  message: string;
  guide: string;
};

type DiagnosticsResponse = {
  acestep: DiagnosticResult;
  runpod: DiagnosticResult;
  ltx2: DiagnosticResult;
  moviepy: DiagnosticResult;
  playwright: DiagnosticResult;
};

export default function DiagnosticsPage() {
  const [results, setResults] = useState<DiagnosticsResponse | null>(null);
  const [diagError, setDiagError] = useState<string | null>(null);
  const [health, setHealth] = useState<HealthTelemetryData | null>(null);
  const [healthError, setHealthError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const runDiagnostics = useCallback(async () => {
    setLoading(true);
    setDiagError(null);
    setHealthError(null);

    const [diagRes, healthRes] = await Promise.allSettled([
      fetch('/api/diagnostics', { cache: 'no-store' }),
      fetch('/api/telemetry/health', { cache: 'no-store' }),
    ]);

    if (diagRes.status === 'fulfilled') {
      try {
        const data = await diagRes.value.json();
        if (!diagRes.value.ok) {
          setDiagError(data?.error || `HTTP ${diagRes.value.status}`);
        } else {
          setResults(data);
        }
      } catch (e) {
        setDiagError(e instanceof Error ? e.message : 'Invalid diagnostics JSON');
      }
    } else {
      setDiagError(diagRes.reason instanceof Error ? diagRes.reason.message : 'Failed to reach /api/diagnostics');
    }

    if (healthRes.status === 'fulfilled') {
      try {
        const hJson = await healthRes.value.json();
        setHealth(hJson?.data || null);
        if (!healthRes.value.ok && hJson?.error) {
          setHealthError(hJson.error);
        }
      } catch (e) {
        setHealthError(e instanceof Error ? e.message : 'Invalid health JSON');
      }
    } else {
      setHealthError(healthRes.reason instanceof Error ? healthRes.reason.message : 'Failed to reach /api/telemetry/health');
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    runDiagnostics();
  }, [runDiagnostics]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'OK':
        return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
      case 'NOT_CONFIGURED':
        return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
      case 'ERROR':
        return 'bg-rose-500/10 text-rose-400 border-rose-500/20';
      default:
        return 'bg-slate-500/10 text-slate-400 border-slate-500/20';
    }
  };

  const skillNames: Record<keyof DiagnosticsResponse, string> = {
    acestep: 'ACE-Step 1.5 (Music Generation)',
    runpod: 'RunPod (Cloud GPU Integration)',
    ltx2: 'LTX-2.3 (Video Generation)',
    moviepy: 'MoviePy (Video Composition)',
    playwright: 'Playwright (Browser Automation)',
  };

  return (
    <div className="max-w-[1400px] mx-auto p-4 md:p-8 min-h-[calc(100vh-4rem)] space-y-10">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[var(--border)] pb-6">
        <div>
          <h1 className="text-3xl font-bold text-[var(--foreground)] tracking-tight">
            System Health & Capabilities
          </h1>
          <p className="text-sm text-[var(--muted)] mt-2">
            Real SQLite integrity, SHA-256 skill locks, local inference reachability, and media toolchain diagnostics.
          </p>
        </div>
        <button
          onClick={runDiagnostics}
          disabled={loading}
          className="px-4 py-2 bg-[var(--primary)] text-black rounded-full text-xs font-bold uppercase tracking-widest transition-opacity disabled:opacity-50 cursor-pointer"
        >
          {loading ? 'Running Checks...' : 'Run All Checks'}
        </button>
      </header>

      {/* Core System Health & Integrity */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold text-[var(--foreground)]">Core Infrastructure Integrity</h2>
        <HealthSection data={health} loading={loading} error={healthError} onReload={runDiagnostics} />
      </section>

      {/* Existing Generalized Capabilities Suite */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold text-[var(--foreground)]">Generalized Skill Capabilities</h2>
        {diagError && (
          <div className="glass-card p-4 border border-rose-500/30 text-rose-300 text-xs font-mono">
            Capabilities check error: {diagError}
          </div>
        )}
        {loading && !results ? (
          <div className="animate-pulse space-y-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-24 bg-[var(--surface)] rounded-xl w-full" />
            ))}
          </div>
        ) : results ? (
          <div className="grid gap-4">
            {(Object.keys(results) as Array<keyof DiagnosticsResponse>).map((key) => {
              const res = results[key];
              return (
                <div key={key} className="glass-card p-6 transition-all">
                  <div className="flex justify-between items-start mb-3">
                    <h3 className="text-base font-semibold text-[var(--foreground)]">
                      {skillNames[key] || key}
                    </h3>
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-mono font-medium border ${getStatusColor(res.status)}`}
                    >
                      {res.status.replace('_', ' ')}
                    </span>
                  </div>
                  <p className="text-[var(--muted)] text-sm mb-3">{res.message}</p>
                  {res.guide && (
                    <div className="bg-sky-500/10 border border-sky-500/20 rounded-md p-3 mt-3">
                      <p className="text-sky-200 text-xs font-mono">
                        <strong className="text-sky-400">Next Steps:</strong> {res.guide}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : null}
      </section>
    </div>
  );
}
