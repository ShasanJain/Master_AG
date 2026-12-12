'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import {
  Cpu,
  Coins,
  Database,
  HardDrive,
  RefreshCw,
  AlertTriangle,
  ArrowUpRight,
  Layers,
  Server,
} from 'lucide-react';
import { StatusBadge } from '../components/StatusBadge';

type DateRange = '24h' | '7d' | '30d' | 'all';

interface Envelope<T> {
  data: T | null;
  source: string | string[];
  lastUpdated: string;
  availability: string;
  error?: string;
}

interface ModelRow {
  model: string;
  provider: string;
  executions: number;
  prompt_tokens: number;
  completion_tokens: number;
  total_tokens: number;
  reported_records: number;
  estimated_records: number;
  unavailable_records: number;
  avg_tokens_per_execution: number | null;
  cost_usd: number | null;
}

interface TokensPayload {
  summary: {
    total_records: number;
    reported_records: number;
    estimated_records: number;
    unavailable_records: number;
    legacy_mock_records_excluded: number;
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
  by_model: ModelRow[];
  cost_tracking: {
    available: boolean;
    reason: string;
  };
}

interface ResourcesPayload {
  cpu?: { percent?: number | null; count_logical?: number | null };
  memory?: { used_gb?: number | null; total_gb?: number | null; percent?: number | null };
  gpu?: { available?: boolean; name?: string | null; memory_used_mb?: number | null; memory_total_mb?: number | null };
  disk?: { free_bytes?: number | null; percent?: number | null };
  services?: {
    ollama?: { online?: boolean; url?: string; model_count?: number; models?: string[] };
  };
}

export default function ResourceAndCostPage() {
  const [range, setRange] = useState<DateRange>('30d');
  const [loading, setLoading] = useState(true);
  const [tokensEnv, setTokensEnv] = useState<Envelope<TokensPayload> | null>(null);
  const [resourcesEnv, setResourcesEnv] = useState<Envelope<ResourcesPayload> | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [tkRes, rsRes] = await Promise.all([
        fetch(`/api/telemetry/tokens?range=${range}`, { cache: 'no-store' }),
        fetch('/api/telemetry/resources', { cache: 'no-store' }),
      ]);
      const [tkJson, rsJson] = await Promise.all([tkRes.json(), rsRes.json()]);
      setTokensEnv(tkJson);
      setResourcesEnv(rsJson);
      const err = (!tkRes.ok && tkJson?.error) || (!rsRes.ok && rsJson?.error) || null;
      setError(err);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load resource telemetry');
    } finally {
      setLoading(false);
    }
  }, [range]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const tk = tokensEnv?.data;
  const rs = resourcesEnv?.data;
  const models = tk?.by_model || [];

  const getCostLabel = (row: ModelRow) => {
    if (row.cost_usd != null) return `$${row.cost_usd.toFixed(4)}`;
    if ((row.provider || '').toLowerCase() === 'ollama') {
      return 'Local inference ($0 API fee)';
    }
    return 'Rate card not configured';
  };

  return (
    <div className="max-w-[1400px] mx-auto p-4 md:p-8 min-h-[calc(100vh-4rem)] space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[var(--border)] pb-6">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <StatusBadge
              status={error ? 'ERROR' : loading && !tk ? 'ACTIVE' : 'SYNCED'}
              label={error ? 'SOURCE ERROR' : loading && !tk ? 'LOADING' : 'LOCAL TELEMETRY'}
            />
            <span className="text-[11px] font-mono text-[var(--muted)]">
              No payment gateway configured • Local resource & token accounting
            </span>
          </div>
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-[var(--foreground)]">
            Resource Usage & Cost Overview
          </h1>
          <p className="text-sm text-[var(--muted)] max-w-2xl">
            Actual compute utilization, token consumption by provider/model, and rate-card readiness sourced from{' '}
            <code className="font-mono text-xs">tokens.db</code> and <code className="font-mono text-xs">psutil</code>.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={loadData}
            disabled={loading}
            className="px-4 py-2 rounded-full border border-[var(--border)] bg-[var(--surface)] text-xs font-bold uppercase tracking-widest flex items-center gap-2 hover:border-[var(--primary)] cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <div className="flex items-center gap-1 glass-card p-1 rounded-full">
            {(['24h', '7d', '30d', 'all'] as const).map((r) => (
              <button
                key={r}
                onClick={() => setRange(r)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold tracking-widest uppercase cursor-pointer ${
                  range === r
                    ? 'bg-[var(--primary)] text-black'
                    : 'text-[var(--muted)] hover:text-[var(--foreground)]'
                }`}
              >
                {r}
              </button>
            ))}
          </div>
        </div>
      </div>

      {error && (
        <div className="glass-card p-4 border border-rose-500/40 bg-rose-500/10 text-rose-300 text-xs font-mono flex items-center gap-3">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>Backend error: {error}</span>
        </div>
      )}

      {/* Honest Cost Policy Notice */}
      <div className="glass-card p-5 border border-sky-500/30 bg-sky-500/5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="text-xs font-bold font-mono uppercase tracking-wider text-sky-400">
            Internal Workstation Mode — No Simulated Checkout
          </div>
          <p className="text-xs text-[var(--muted)]">
            {tk?.cost_tracking?.reason ||
              'Provider dollar costs are omitted unless verified API rate cards or provider billing responses are configured. Local Ollama inference consumes workstation compute rather than external billing.'}
          </p>
        </div>
        <Link
          href="/telemetry"
          className="text-xs font-mono text-[var(--primary)] hover:underline inline-flex items-center gap-1 shrink-0"
        >
          Full Execution Intelligence <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="glass-card p-5 space-y-2">
          <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--muted)]">
            Live Total Tokens <Coins className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-[var(--foreground)]">
            {tk ? tk.summary.total_tokens.toLocaleString() : 'Unavailable'}
          </div>
          <div className="text-[11px] font-mono text-[var(--muted)]">
            {tk
              ? `${tk.summary.reported_records} reported • ${tk.summary.estimated_records} est • ${tk.summary.unavailable_records} unavail`
              : `Window: ${range}`}
          </div>
        </div>

        <div className="glass-card p-5 space-y-2">
          <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--muted)]">
            Provider Dollar Cost <Layers className="w-4 h-4 text-sky-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-[var(--foreground)]">
            {tk?.cost_tracking?.available ? 'Configured' : 'Not Configured'}
          </div>
          <div className="text-[11px] font-mono text-[var(--muted)]">
            {tk ? `${tk.summary.legacy_mock_records_excluded} legacy seed rows excluded` : 'No fabricated pricing'}
          </div>
        </div>

        <div className="glass-card p-5 space-y-2">
          <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--muted)]">
            Host Compute (CPU / RAM) <Cpu className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-[var(--foreground)]">
            {rs?.cpu?.percent != null && rs?.memory?.percent != null
              ? `${rs.cpu.percent}% / ${rs.memory.percent}%`
              : 'Unavailable'}
          </div>
          <div className="text-[11px] font-mono text-[var(--muted)]">
            {rs?.memory?.used_gb != null && rs?.memory?.total_gb != null
              ? `${rs.memory.used_gb} / ${rs.memory.total_gb} GB RAM`
              : 'psutil host telemetry'}
          </div>
        </div>

        <div className="glass-card p-5 space-y-2">
          <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--muted)]">
            Local Accelerator & LLM <Server className="w-4 h-4 text-purple-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-[var(--foreground)]">
            {rs?.gpu?.available ? rs.gpu.name || 'GPU Ready' : 'CPU Only'}
          </div>
          <div className="text-[11px] font-mono text-[var(--muted)]">
            Ollama: {rs?.services?.ollama?.online ? `Online (${rs.services.ollama.model_count ?? 0} models)` : 'Offline'}
          </div>
        </div>
      </div>

      {/* Per-Model Consumption & Cost Table */}
      <div className="glass-card p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-[var(--foreground)] flex items-center gap-2">
              <Database className="w-4 h-4 text-[var(--primary)]" />
              Token & Provider Consumption Ledger ({range})
            </h2>
            <p className="text-xs font-mono text-[var(--muted)]">
              Provider-reported counts separated from estimates; legacy mock rows excluded.
            </p>
          </div>
        </div>

        {loading && !tk ? (
          <div className="py-10 text-center font-mono text-xs text-[var(--muted)] animate-pulse">
            Loading token and compute telemetry...
          </div>
        ) : models.length === 0 ? (
          <div className="py-10 text-center font-mono text-xs text-[var(--muted)] border border-dashed border-[var(--border)] rounded-xl">
            No live token records recorded in `{range}`. Invoke local Ollama chat or execution pipelines to populate usage.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs font-mono">
              <thead>
                <tr className="border-b border-[var(--border)] text-[var(--muted)] uppercase text-[10px]">
                  <th className="py-2.5 pr-4">Model</th>
                  <th className="py-2.5 px-3">Provider</th>
                  <th className="py-2.5 px-3 text-right">Calls</th>
                  <th className="py-2.5 px-3 text-right">Prompt</th>
                  <th className="py-2.5 px-3 text-right">Completion</th>
                  <th className="py-2.5 px-3 text-right">Total</th>
                  <th className="py-2.5 px-3">Source Breakdown</th>
                  <th className="py-2.5 pl-3 text-right">Cost Status</th>
                </tr>
              </thead>
              <tbody>
                {models.map((m) => (
                  <tr key={`${m.provider}-${m.model}`} className="border-b border-[var(--border)]/50">
                    <td className="py-3 pr-4 font-bold text-[var(--foreground)]">{m.model}</td>
                    <td className="py-3 px-3 text-[var(--muted)]">{m.provider || 'unknown'}</td>
                    <td className="py-3 px-3 text-right">{m.executions}</td>
                    <td className="py-3 px-3 text-right">{m.prompt_tokens.toLocaleString()}</td>
                    <td className="py-3 px-3 text-right">{m.completion_tokens.toLocaleString()}</td>
                    <td className="py-3 px-3 text-right font-bold">{m.total_tokens.toLocaleString()}</td>
                    <td className="py-3 px-3 text-[var(--muted)]">
                      {m.reported_records} rep / {m.estimated_records} est / {m.unavailable_records} na
                    </td>
                    <td className="py-3 pl-3 text-right text-[var(--muted)]">{getCostLabel(m)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Hardware Storage Footer */}
      <div className="glass-card p-5 flex items-center justify-between text-xs font-mono text-[var(--muted)]">
        <div className="flex items-center gap-2">
          <HardDrive className="w-4 h-4" />
          <span>
            Disk usage:{' '}
            {rs?.disk?.percent != null && rs.disk.free_bytes != null
              ? `${rs.disk.percent}% used (${(rs.disk.free_bytes / 1024 ** 3).toFixed(2)} GB free)`
              : 'Unavailable'}
          </span>
        </div>
        <span>Source: tokens.db + system_metrics.py</span>
      </div>
    </div>
  );
}
