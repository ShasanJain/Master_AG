'use client';

import { useState, useEffect, useCallback } from 'react';
import { RefreshCw } from 'lucide-react';

interface ModelUsage {
  model: string;
  provider?: string;
  executions: number;
  prompt_tokens: number;
  completion_tokens: number;
  total_tokens: number;
}

interface DailyBucket {
  period: string;
  total_tokens: number;
  executions: number;
}

interface TokenTelemetryPayload {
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
  by_model: ModelUsage[];
  daily: DailyBucket[];
}

export function TokenWidget() {
  const [payload, setPayload] = useState<TokenTelemetryPayload | null>(null);
  const [availability, setAvailability] = useState<string>('loading');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchTokens = useCallback(async () => {
    try {
      const res = await fetch('/api/telemetry/tokens?range=7d', { cache: 'no-store' });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json?.error || `HTTP ${res.status}`);
      }
      setPayload(json.data);
      setAvailability(json.availability || 'available');
      setErrorMsg(null);
    } catch (e) {
      setErrorMsg(e instanceof Error ? e.message : 'Unavailable');
      setAvailability('error');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTokens();
  }, [fetchTokens]);

  if (loading) {
    return (
      <div className="glass-card p-6 h-full flex flex-col justify-between animate-pulse">
        <div className="h-4 w-24 bg-[var(--border)] rounded mb-4"></div>
        <div className="h-12 w-full bg-[var(--surface)] rounded"></div>
      </div>
    );
  }

  if (availability === 'error' || !payload) {
    return (
      <div className="glass-card p-6 h-full flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-bold text-[var(--muted)] uppercase tracking-widest">Token Ledger</span>
          <span className="text-[9px] font-mono text-rose-400 bg-rose-500/10 px-2 py-0.5 rounded border border-rose-500/20">ERROR</span>
        </div>
        <p className="text-xs font-mono text-rose-300 mt-2">{errorMsg || 'Failed to read tokens.db'}</p>
        <button onClick={fetchTokens} className="text-[10px] font-mono text-[var(--primary)] hover:underline self-start flex items-center gap-1">
          <RefreshCw className="w-3 h-3" /> Retry
        </button>
      </div>
    );
  }

  const { summary, by_model, daily } = payload;

  if (summary.total_records === 0) {
    return (
      <div className="glass-card p-6 h-full flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-bold text-[var(--muted)] uppercase tracking-widest">Token Ledger (7d)</span>
          <span className="text-[9px] font-mono text-[var(--muted)] bg-[var(--background)] px-2 py-0.5 rounded border border-[var(--border)]">NO DATA</span>
        </div>
        <div>
          <h3 className="text-2xl font-bold tracking-tighter text-[var(--foreground)]">0</h3>
          <p className="text-xs text-[var(--muted)] mt-1">
            No live LLM token calls logged in the last 7 days.
          </p>
          {summary.legacy_mock_records_excluded > 0 && (
            <p className="text-[10px] font-mono text-[var(--faint)] mt-1">
              {summary.legacy_mock_records_excluded} legacy seed records excluded
            </p>
          )}
        </div>
      </div>
    );
  }

  const maxDaily = Math.max(...daily.map((d) => d.total_tokens), 1);

  return (
    <div className="glass-card p-6 h-full flex flex-col relative overflow-hidden group">
      <div className="flex items-center justify-between mb-3 z-10">
        <span className="text-[10px] font-bold text-[var(--muted)] uppercase tracking-widest flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-cyan-500 shadow-[0_0_8px_#06b6d4]"></span>
          Token Ledger (7d)
        </span>
        <span className="text-[9px] font-mono text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded border border-cyan-500/20">
          TOKENS.DB
        </span>
      </div>

      <div className="flex-1 flex flex-col justify-center z-10">
        <div className="flex items-end gap-2">
          <h3 className="text-3xl font-bold tracking-tighter text-[var(--foreground)]">
            {summary.total_tokens.toLocaleString()}
          </h3>
          <span className="text-[10px] font-bold text-[var(--faint)] uppercase tracking-widest mb-1.5">
            {summary.reported_records}R / {summary.estimated_records}E
          </span>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2 text-[9px] font-mono uppercase text-[var(--muted)] tracking-wider">
          {by_model.slice(0, 4).map((u) => (
            <div key={u.model} className="flex justify-between border-b border-[var(--border)] pb-1">
              <span className="truncate pr-2">{u.model}</span>
              <span className="text-[var(--foreground)]">{u.total_tokens.toLocaleString()}</span>
            </div>
          ))}
        </div>
      </div>

      {daily.length > 0 && (
        <div className="mt-3 h-7 flex items-end gap-1 z-10">
          {daily.map((d) => {
            const heightPct = Math.max(12, (d.total_tokens / maxDaily) * 100);
            return (
              <div key={d.period} className="flex-1 flex flex-col justify-end group/bar relative">
                <div
                  className="w-full bg-cyan-500/25 rounded-sm hover:bg-cyan-400 transition-all"
                  style={{ height: `${heightPct}%` }}
                  title={`${d.period}: ${d.total_tokens.toLocaleString()} tokens`}
                />
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
