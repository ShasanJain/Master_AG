'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import Link from 'next/link';
import { Search, Download, AlertTriangle, RefreshCw } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';

interface ExecRow {
  execution_id: string;
  mission: string;
  agent: string;
  skill: string;
  model?: string | null;
  status: string;
  validation_status: string;
  duration_ms?: number | null;
  timestamp?: string | null;
}

export function DataMatrix() {
  const [rows, setRows] = useState<ExecRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const loadExecutions = useCallback(async () => {
    try {
      const res = await fetch('/api/telemetry/executions?range=all', { cache: 'no-store' });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.error || `HTTP ${res.status}`);
      setRows(json.data?.records || []);
      setErrorMsg(null);
    } catch (e) {
      setErrorMsg(e instanceof Error ? e.message : 'Failed to load execution matrix');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadExecutions();
  }, [loadExecutions]);

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((r) => {
      if (statusFilter !== 'ALL' && r.status !== statusFilter) return false;
      if (!q) return true;
      return (
        r.execution_id.toLowerCase().includes(q) ||
        r.mission.toLowerCase().includes(q) ||
        r.agent.toLowerCase().includes(q) ||
        r.skill.toLowerCase().includes(q)
      );
    });
  }, [rows, search, statusFilter]);

  const chartData = useMemo(() => {
    const byDate: Record<string, { date: string; count: number }> = {};
    filteredRows.forEach((r) => {
      const date = r.timestamp ? r.timestamp.slice(0, 10) : 'Unknown';
      if (!byDate[date]) byDate[date] = { date, count: 0 };
      byDate[date].count += 1;
    });
    return Object.values(byDate).sort((a, b) => a.date.localeCompare(b.date)).slice(-14);
  }, [filteredRows]);

  const exportCsv = () => {
    const header = 'execution_id,timestamp,mission,agent,skill,status,validation_status,duration_ms\n';
    const body = filteredRows
      .map((r) =>
        [
          r.execution_id,
          r.timestamp || '',
          `"${(r.mission || '').replace(/"/g, '""')}"`,
          r.agent,
          r.skill,
          r.status,
          r.validation_status,
          r.duration_ms ?? '',
        ].join(',')
      )
      .join('\n');
    const blob = new Blob([header + body], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'jack-executions.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col gap-6 h-full font-sans">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-[var(--border)] pb-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-[var(--foreground)] font-mono">
            Execution Data Matrix
          </h2>
          <p className="text-[10px] font-bold text-[var(--primary)] uppercase tracking-widest font-mono mt-1">
            Canonical Execution Ledger (`tokens.db`)
          </p>
        </div>

        <div className="flex flex-wrap gap-2 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]" size={16} />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search executions..."
              className="w-full bg-[var(--surface)] border border-[var(--border)] rounded-sm py-2 pl-9 pr-3 text-sm text-[var(--foreground)] focus:outline-none focus:border-[var(--primary)] transition-all font-mono placeholder:text-[var(--faint)]"
            />
          </div>
          <select
            aria-label="Filter matrix status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-[var(--surface)] border border-[var(--border)] px-3 py-2 rounded-sm text-xs font-mono text-[var(--foreground)]"
          >
            <option value="ALL">ALL</option>
            <option value="SUCCESS">SUCCESS</option>
            <option value="COMPLETED">COMPLETED</option>
            <option value="QUEUED">QUEUED</option>
            <option value="FAILED">FAILED</option>
            <option value="ERROR">ERROR</option>
          </select>
          <button
            onClick={exportCsv}
            disabled={filteredRows.length === 0}
            className="bg-[var(--background)] border border-[var(--border)] text-[var(--primary)] p-2 rounded-sm transition-colors cursor-pointer flex items-center gap-2 px-4 hover:border-[var(--primary)] hover:bg-[var(--surface)] disabled:opacity-40"
          >
            <Download size={16} />
            <span className="hidden sm:inline text-xs font-bold uppercase tracking-widest font-mono">CSV</span>
          </button>
        </div>
      </div>

      {errorMsg && (
        <div className="p-4 border border-rose-500/40 bg-rose-500/10 text-rose-300 text-xs font-mono flex items-center justify-between">
          <span className="flex items-center gap-2">
            <AlertTriangle size={14} /> {errorMsg}
          </span>
          <button onClick={loadExecutions} className="underline flex items-center gap-1">
            <RefreshCw size={12} /> Retry
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1 min-h-[420px]">
        <div className="lg:col-span-1 border border-[var(--border)] bg-[var(--surface)] rounded-sm p-5 shadow-sm flex flex-col">
          <h2 className="text-xs uppercase tracking-widest font-bold mb-4 border-b border-[var(--border)] pb-2 text-[var(--foreground)] font-mono">
            Daily Execution Volume
          </h2>
          {chartData.length === 0 ? (
            <div className="flex-1 flex items-center justify-center text-xs font-mono text-[var(--muted)]">
              {loading ? 'Loading chart...' : 'No executions in dataset'}
            </div>
          ) : (
            <div className="flex-1 min-h-[260px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                  <XAxis dataKey="date" tick={{ fill: '#94a3b8', fontSize: 10 }} />
                  <YAxis allowDecimals={false} tick={{ fill: '#94a3b8', fontSize: 10 }} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #334155', fontSize: 12 }}
                  />
                  <Bar dataKey="count" fill="#22c55e" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="lg:col-span-2 border border-[var(--border)] bg-[var(--surface)] rounded-sm shadow-sm overflow-hidden flex flex-col">
          <div className="p-4 border-b border-[var(--border)] flex justify-between items-center bg-[var(--background)]">
            <h2 className="text-xs uppercase tracking-widest font-bold text-[var(--foreground)] font-mono">
              Recorded Executions ({filteredRows.length})
            </h2>
            <Link href="/logs" className="text-[10px] text-[var(--primary)] hover:underline font-bold font-mono tracking-widest uppercase">
              Full Ledger
            </Link>
          </div>
          <div className="flex-1 overflow-auto custom-scrollbar">
            <table className="w-full text-sm text-left">
              <thead className="text-[10px] text-[var(--muted)] uppercase tracking-widest bg-[var(--surface)] sticky top-0 z-10 font-mono">
                <tr>
                  <th className="px-4 py-3 font-bold border-b border-[var(--border)]">ID</th>
                  <th className="px-4 py-3 font-bold border-b border-[var(--border)]">Date</th>
                  <th className="px-4 py-3 font-bold border-b border-[var(--border)]">Mission / Skill</th>
                  <th className="px-4 py-3 font-bold border-b border-[var(--border)]">Exec</th>
                  <th className="px-4 py-3 font-bold text-right border-b border-[var(--border)]">Duration</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-10 text-center text-xs font-mono text-[var(--muted)]">
                      Loading execution records...
                    </td>
                  </tr>
                ) : filteredRows.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-10 text-center text-xs font-mono text-[var(--muted)]">
                      No execution records match filters.
                    </td>
                  </tr>
                ) : (
                  filteredRows.slice(0, 50).map((row) => (
                    <tr key={row.execution_id} className="border-b border-[var(--border)] hover:bg-[var(--background)]">
                      <td className="px-4 py-3 font-mono text-[10px] font-bold text-[var(--foreground)]">
                        {row.execution_id}
                      </td>
                      <td className="px-4 py-3 text-[10px] font-mono text-[var(--muted)]">
                        {row.timestamp ? row.timestamp.slice(0, 10) : 'Unknown'}
                      </td>
                      <td className="px-4 py-3 text-xs text-[var(--foreground)]">
                        <div className="font-medium truncate max-w-[220px]">{row.mission}</div>
                        <div className="text-[10px] font-mono text-[var(--muted)]">{row.skill}</div>
                      </td>
                      <td className="px-4 py-3">
                        <span className="px-2 py-0.5 rounded-sm text-[9px] font-bold uppercase tracking-widest bg-[var(--background)] border border-[var(--border)]">
                          {row.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-xs text-[var(--muted)]">
                        {typeof row.duration_ms === 'number' ? `${Math.round(row.duration_ms)} ms` : '—'}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
