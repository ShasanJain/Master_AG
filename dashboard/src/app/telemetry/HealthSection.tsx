'use client';

import { ShieldAlert, ShieldCheck, AlertTriangle, RefreshCw, Database, HardDrive, KeyRound, Cpu } from 'lucide-react';
import { StatusBadge } from '../components/StatusBadge';

export interface HealthCheckItem {
  id: string;
  name: string;
  category: string;
  status: 'OK' | 'WARN' | 'FAIL' | 'UNAVAILABLE';
  last_checked: string;
  details: string;
  remediation: string;
}

export interface HealthTelemetryData {
  checked_at: number;
  checked_at_iso: string;
  overall_status: 'HEALTHY' | 'DEGRADED' | 'FAIL' | 'UNAVAILABLE';
  summary: {
    total: number;
    ok: number;
    warn: number;
    fail: number;
    unavailable: number;
  };
  checks: HealthCheckItem[];
  databases: {
    openmemory: { status: string; row_counts?: Record<string, number>; orphan_vectors?: number | null };
    tokens: { status: string; row_counts?: Record<string, number> };
  };
  services: {
    ollama?: { online?: boolean; url?: string; models?: string[]; model_count?: number };
  };
  storage: {
    total_bytes?: number | null;
    used_bytes?: number | null;
    free_bytes?: number | null;
    percent?: number | null;
  };
}

function mapStatusBadge(status: HealthCheckItem['status']): 'SYNCED' | 'DEGRADED' | 'ERROR' | 'UNAVAILABLE' {
  switch (status) {
    case 'OK':
      return 'SYNCED';
    case 'WARN':
      return 'DEGRADED';
    case 'FAIL':
      return 'ERROR';
    default:
      return 'UNAVAILABLE';
  }
}

export function HealthSection({
  data,
  loading,
  error,
  onReload,
}: {
  data: HealthTelemetryData | null | undefined;
  loading: boolean;
  error?: string | null;
  onReload?: () => void;
}) {
  if (loading && !data) {
    return (
      <div className="glass-card p-10 text-center font-mono text-xs text-[var(--muted)] animate-pulse">
        Running real SQLite, SHA-256 lock, Ollama, and environment health checks...
      </div>
    );
  }

  if (!data) {
    return (
      <div className="glass-card p-8 border border-rose-500/30 bg-rose-500/5 text-center space-y-3">
        <div className="font-mono text-xs text-rose-400">
          System health telemetry unavailable{error ? `: ${error}` : '.'}
        </div>
        {onReload && (
          <button
            onClick={onReload}
            className="px-4 py-1.5 rounded-full border border-rose-500/40 text-xs font-mono text-rose-300 hover:bg-rose-500/10 cursor-pointer"
          >
            Retry Health Check
          </button>
        )}
      </div>
    );
  }

  const summary = data.summary || {
    total: data.checks?.length || 0,
    ok: 0,
    warn: 0,
    fail: 0,
    unavailable: 0,
  };

  return (
    <div className="space-y-6">
      {/* Honest Overall Banner */}
      <div className="glass-card p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-3">
            <StatusBadge
              status={
                data.overall_status === 'HEALTHY'
                  ? 'SYNCED'
                  : data.overall_status === 'DEGRADED'
                    ? 'DEGRADED'
                    : data.overall_status === 'FAIL'
                      ? 'ERROR'
                      : 'UNAVAILABLE'
              }
              label={`STATUS: ${data.overall_status}`}
            />
            <span className="text-[11px] font-mono text-[var(--muted)]">
              Checked: {data.checked_at_iso}
            </span>
          </div>
          <h2 className="text-lg font-bold text-[var(--foreground)]">
            Verified System Integrity & Environment Checks
          </h2>
          <p className="text-xs font-mono text-[var(--muted)]">
            Computed directly from SQLite `PRAGMA integrity_check`, SHA-256 `skills-lock.json`, runtime binaries, Ollama, and disk stats. No synthetic readiness scores.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {onReload && (
            <button
              onClick={onReload}
              className="px-4 py-2 rounded-full border border-[var(--border)] bg-[var(--surface)] text-xs font-bold uppercase tracking-widest flex items-center gap-2 hover:border-[var(--primary)] cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              Re-check Now
            </button>
          )}
        </div>
      </div>

      {/* Summary Tiles */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-card p-4 space-y-1">
          <div className="text-[10px] font-mono uppercase text-[var(--muted)] flex items-center justify-between">
            Checks Passing <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-emerald-400">
            {summary.ok} / {summary.total}
          </div>
        </div>
        <div className="glass-card p-4 space-y-1">
          <div className="text-[10px] font-mono uppercase text-[var(--muted)] flex items-center justify-between">
            Warnings <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-amber-400">{summary.warn}</div>
        </div>
        <div className="glass-card p-4 space-y-1">
          <div className="text-[10px] font-mono uppercase text-[var(--muted)] flex items-center justify-between">
            Failed Checks <ShieldAlert className="w-3.5 h-3.5 text-rose-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-rose-400">{summary.fail}</div>
        </div>
        <div className="glass-card p-4 space-y-1">
          <div className="text-[10px] font-mono uppercase text-[var(--muted)] flex items-center justify-between">
            Memory Nodes <Database className="w-3.5 h-3.5 text-sky-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-[var(--foreground)]">
            {data.databases?.openmemory?.row_counts?.memories ?? 'Unavailable'}
          </div>
        </div>
      </div>

      {/* Individual Check Matrix */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {(data.checks || []).map((chk) => (
          <div
            key={chk.id}
            className="glass-card p-5 space-y-3 border border-[var(--border)] flex flex-col justify-between"
          >
            <div className="space-y-2">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-[10px] font-mono uppercase tracking-widest text-[var(--muted)]">
                    {chk.category}
                  </div>
                  <h3 className="text-sm font-bold text-[var(--foreground)]">{chk.name}</h3>
                </div>
                <StatusBadge status={mapStatusBadge(chk.status)} label={chk.status} />
              </div>

              <div className="text-xs font-mono text-[var(--foreground)]/90 break-words">
                {chk.details}
              </div>
            </div>

            <div className="pt-2 border-t border-[var(--border)]/60 space-y-1 text-[11px] font-mono">
              <div className="text-[var(--muted)]">Last checked: {chk.last_checked}</div>
              <div
                className={
                  chk.status === 'OK'
                    ? 'text-[var(--muted)]'
                    : chk.status === 'FAIL'
                      ? 'text-rose-300'
                      : 'text-amber-300'
                }
              >
                Remediation: {chk.remediation}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Storage & Local LLM Snapshot */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-mono">
        <div className="glass-card p-4 space-y-1">
          <div className="flex items-center gap-2 text-[var(--muted)] uppercase text-[10px]">
            <Cpu className="w-3.5 h-3.5" /> Ollama Models ({data.services?.ollama?.model_count ?? 0})
          </div>
          <div className="text-[var(--foreground)] truncate">
            {data.services?.ollama?.models?.length
              ? data.services.ollama.models.join(', ')
              : 'Ollama offline or no local models'}
          </div>
        </div>
        <div className="glass-card p-4 space-y-1">
          <div className="flex items-center gap-2 text-[var(--muted)] uppercase text-[10px]">
            <HardDrive className="w-3.5 h-3.5" /> Disk Free / Used
          </div>
          <div className="text-[var(--foreground)]">
            {data.storage?.free_bytes != null
              ? `${(data.storage.free_bytes / 1024 ** 3).toFixed(2)} GB free (${data.storage.percent}% used)`
              : 'Unavailable'}
          </div>
        </div>
        <div className="glass-card p-4 space-y-1">
          <div className="flex items-center gap-2 text-[var(--muted)] uppercase text-[10px]">
            <KeyRound className="w-3.5 h-3.5" /> Secret Handling
          </div>
          <div className="text-[var(--muted)]">
            Key presence verified locally; raw tokens & secrets never leave `.env`.
          </div>
        </div>
      </div>
    </div>
  );
}
