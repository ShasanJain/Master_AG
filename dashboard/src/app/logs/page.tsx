'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import { StatusBadge } from '../components/StatusBadge';
import {
  ChevronDown,
  ChevronUp,
  Activity,
  TerminalSquare,
  AlertTriangle,
  CheckCircle2,
  Clock,
  RotateCcw,
  RefreshCw,
  ExternalLink,
} from 'lucide-react';
import SovereigntyPanel from '../components/SovereigntyPanel';

interface LifecycleEvent {
  event_type: string;
  timestamp: number;
  timestamp_iso?: string;
  actor?: string;
  details?: unknown;
}

interface ExecutionRecord {
  execution_id: string;
  id: string;
  parent_execution_id?: string | null;
  mission_name?: string | null;
  mission: string;
  user_command?: string | null;
  agent_name?: string | null;
  agent: string;
  skill_name?: string | null;
  skill: string;
  model?: string | null;
  provider?: string | null;
  timestamp: string | null;
  start_time?: number | null;
  duration_ms?: number | null;
  status: string;
  attempt_number?: number;
  retry_count?: number;
  prompt_tokens?: number | null;
  completion_tokens?: number | null;
  error_message?: string | null;
  output_location?: string | null;
  validation_status: string;
  details?: string | null;
  source_store?: string;
  events?: LifecycleEvent[];
}

export default function LogsPage() {
  const [logs, setLogs] = useState<ExecutionRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [dateRange, setDateRange] = useState<'24h' | '7d' | '30d' | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [agentFilter, setAgentFilter] = useState<string>('ALL');
  const [skillFilter, setSkillFilter] = useState<string>('ALL');
  const [sortBy, setSortBy] = useState<'DATE' | 'MISSION' | 'STATUS' | 'DURATION'>('DATE');
  const [showStats, setShowStats] = useState(false);

  const fetchLogs = useCallback(async () => {
    try {
      const res = await fetch(`/api/logs?range=${dateRange}`, { cache: 'no-store' });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || `HTTP ${res.status}`);
      }
      if (!Array.isArray(data)) {
        throw new Error('Invalid execution log payload returned by backend');
      }
      setLogs(data);
      setFetchError(null);
      setLastUpdated(new Date().toLocaleTimeString());
    } catch (error) {
      setFetchError(error instanceof Error ? error.message : 'Failed to fetch execution logs');
    } finally {
      setIsLoading(false);
    }
  }, [dateRange]);

  useEffect(() => {
    setIsLoading(true);
    fetchLogs();
    const interval = setInterval(fetchLogs, 5000);
    return () => clearInterval(interval);
  }, [fetchLogs]);

  const uniqueAgents = useMemo(() => {
    const set = new Set<string>();
    logs.forEach((l) => {
      if (l.agent_name || l.agent) set.add(l.agent_name || l.agent);
    });
    return ['ALL', ...Array.from(set).sort()];
  }, [logs]);

  const uniqueSkills = useMemo(() => {
    const set = new Set<string>();
    logs.forEach((l) => {
      if (l.skill_name || l.skill) set.add(l.skill_name || l.skill);
    });
    return ['ALL', ...Array.from(set).sort()];
  }, [logs]);

  const uniqueStatuses = useMemo(() => {
    const set = new Set<string>();
    logs.forEach((l) => {
      if (l.status) set.add(l.status.toUpperCase());
    });
    return ['ALL', ...Array.from(set).sort()];
  }, [logs]);

  const filteredLogs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return logs
      .filter((log) => {
        if (statusFilter !== 'ALL' && log.status.toUpperCase() !== statusFilter) return false;
        const ag = log.agent_name || log.agent || '';
        if (agentFilter !== 'ALL' && ag !== agentFilter) return false;
        const sk = log.skill_name || log.skill || '';
        if (skillFilter !== 'ALL' && sk !== skillFilter) return false;
        if (!q) return true;
        return (
          (log.execution_id || '').toLowerCase().includes(q) ||
          (log.mission || '').toLowerCase().includes(q) ||
          (log.user_command || '').toLowerCase().includes(q) ||
          ag.toLowerCase().includes(q) ||
          sk.toLowerCase().includes(q) ||
          (log.model || '').toLowerCase().includes(q) ||
          (log.error_message || '').toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        if (sortBy === 'DATE') {
          return (b.start_time || 0) - (a.start_time || 0);
        }
        if (sortBy === 'MISSION') return (a.mission || '').localeCompare(b.mission || '');
        if (sortBy === 'DURATION') return (b.duration_ms || -1) - (a.duration_ms || -1);
        return (a.status || '').localeCompare(b.status || '');
      });
  }, [logs, search, statusFilter, agentFilter, skillFilter, sortBy]);

  const stats = useMemo(() => {
    const total = filteredLogs.length;
    if (total === 0) {
      return {
        total: 0,
        successes: 0,
        errors: 0,
        queued: 0,
        retries: 0,
        successRate: null as string | null,
        avgDurationMs: null as number | null,
        topSkills: [] as { name: string; count: number; percentage: number }[],
      };
    }

    let successes = 0;
    let errors = 0;
    let queued = 0;
    let retries = 0;
    const durations: number[] = [];
    const skillCounts: Record<string, number> = {};

    filteredLogs.forEach((log) => {
      const st = log.status.toUpperCase();
      if (st === 'SUCCESS' || st === 'COMPLETED') successes++;
      else if (st === 'ERROR' || st === 'FAILED') errors++;
      else if (st === 'QUEUED' || st === 'RUNNING') queued++;

      if (typeof log.retry_count === 'number') retries += log.retry_count;
      if (typeof log.duration_ms === 'number') durations.push(log.duration_ms);
      const sk = log.skill_name || log.skill || 'UNKNOWN';
      skillCounts[sk] = (skillCounts[sk] || 0) + 1;
    });

    const completedDenom = successes + errors;
    const successRate = completedDenom > 0 ? ((successes / completedDenom) * 100).toFixed(1) : null;
    const avgDurationMs =
      durations.length > 0 ? Math.round(durations.reduce((a, b) => a + b, 0) / durations.length) : null;

    const sortedSkills = Object.entries(skillCounts)
      .sort((a, b) => b[1] - a[1])
      .map(([name, count]) => ({ name, count, percentage: Math.round((count / total) * 100) }))
      .slice(0, 5);

    return {
      total,
      successes,
      errors,
      queued,
      retries,
      successRate,
      avgDurationMs,
      topSkills: sortedSkills,
    };
  }, [filteredLogs]);

  const headerStatus = fetchError ? 'ERROR' : isLoading ? 'ACTIVE' : 'SYNCED';
  const headerLabel = fetchError ? 'BACKEND ERROR' : isLoading ? 'LOADING' : `LEDGER (${logs.length})`;

  return (
    <>
      <div className="atmospheric-orb orb-emerald"></div>
      <div className="atmospheric-orb orb-sapphire"></div>
      <div className="max-w-6xl mx-auto space-y-10 relative z-10 p-6">
        <section className="flex flex-col md:flex-row justify-between items-start gap-6">
          <div className="space-y-3">
            <div className="flex items-center gap-4">
              <h2 className="text-5xl font-bold tracking-tighter text-[var(--foreground)]">Mission Logs</h2>
              <StatusBadge status={headerStatus} label={headerLabel} />
            </div>
            <p className="text-[var(--muted)] max-w-xl text-sm leading-relaxed">
              Canonical execution audit trail backed by <code className="font-mono text-xs">tokens.db</code>. Execution
              completion and output validation are tracked as independent states.
            </p>
            {lastUpdated && (
              <span className="text-[10px] font-mono text-[var(--faint)] uppercase tracking-widest block">
                Source: tokens.db:executions • Last updated {lastUpdated}
              </span>
            )}
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={fetchLogs}
              className="px-4 py-4 rounded-xl text-xs font-bold uppercase tracking-widest border bg-[var(--surface)] border-[var(--border)] text-[var(--muted)] hover:text-[var(--foreground)] flex items-center gap-2 cursor-pointer"
              title="Refresh logs"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Refresh
            </button>
            <button
              onClick={() => setShowStats(!showStats)}
              className={`px-8 py-4 rounded-xl text-xs font-bold uppercase tracking-widest transition-all border cursor-pointer ${
                showStats
                  ? 'shiny-button active'
                  : 'bg-[var(--surface)] border-[var(--border)] text-[var(--muted)] hover:text-[var(--foreground)]'
              }`}
            >
              {showStats ? 'Close Analytics' : 'Engine Analytics'}
            </button>
          </div>
        </section>

        {fetchError && (
          <div className="glass-card p-5 border border-[var(--status-rose)]/40 bg-[var(--status-rose-bg)] text-[var(--status-rose)] flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 text-xs font-mono">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>Failed to load canonical execution ledger: {fetchError}</span>
            </div>
            <button
              onClick={fetchLogs}
              className="px-3 py-1.5 rounded border border-current text-[10px] font-bold uppercase tracking-widest"
            >
              Retry
            </button>
          </div>
        )}

        {showStats && (
          <section className="animate-in fade-in slide-in-from-top-4 duration-500 space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <StatCard
                label="Filtered Executions"
                value={String(stats.total)}
                sub={`${stats.queued} active / queued`}
                icon={<TerminalSquare className="w-4 h-4" />}
              />
              <StatCard
                label="Measured Success Rate"
                value={stats.successRate !== null ? `${stats.successRate}%` : 'N/A'}
                sub={`${stats.successes} passed / ${stats.errors} failed`}
                status={stats.successRate !== null && parseFloat(stats.successRate) >= 80 ? 'OPTIMAL' : undefined}
                icon={<CheckCircle2 className="w-4 h-4 text-emerald-500" />}
              />
              <StatCard
                label="Average Duration"
                value={stats.avgDurationMs !== null ? `${stats.avgDurationMs} ms` : 'Unavailable'}
                sub="Computed where duration recorded"
                icon={<Clock className="w-4 h-4 text-[var(--status-blue)]" />}
              />
              <StatCard
                label="Recorded Retries"
                value={String(stats.retries)}
                sub={`Top skill: ${stats.topSkills[0]?.name || 'None'}`}
                icon={<RotateCcw className="w-4 h-4" />}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="glass-card p-8 bg-[var(--surface)] space-y-6">
                <h3 className="text-xs font-bold text-[var(--faint)] uppercase tracking-[0.2em]">
                  Skill Invocation Distribution
                </h3>
                {stats.topSkills.length === 0 ? (
                  <p className="text-xs text-[var(--muted)] font-mono">No skill invocations in current filter.</p>
                ) : (
                  <div className="space-y-4">
                    {stats.topSkills.map((skill, idx) => (
                      <UsageBar key={idx} label={skill.name} percentage={skill.percentage} count={skill.count} />
                    ))}
                  </div>
                )}
              </div>
              <div className="glass-card p-8 bg-[var(--surface)] space-y-4">
                <h3 className="text-xs font-bold text-[var(--faint)] uppercase tracking-[0.2em]">
                  Outcome Breakdown
                </h3>
                <div className="grid grid-cols-3 gap-4 pt-2">
                  <div className="p-4 rounded-xl bg-[var(--background)] border border-[var(--border)]">
                    <div className="text-[10px] font-bold text-[var(--muted)] uppercase">Completed</div>
                    <div className="text-2xl font-bold text-emerald-500 mt-1">{stats.successes}</div>
                  </div>
                  <div className="p-4 rounded-xl bg-[var(--background)] border border-[var(--border)]">
                    <div className="text-[10px] font-bold text-[var(--muted)] uppercase">Failed / Err</div>
                    <div className="text-2xl font-bold text-rose-500 mt-1">{stats.errors}</div>
                  </div>
                  <div className="p-4 rounded-xl bg-[var(--background)] border border-[var(--border)]">
                    <div className="text-[10px] font-bold text-[var(--muted)] uppercase">Queued / Run</div>
                    <div className="text-2xl font-bold text-sky-400 mt-1">{stats.queued}</div>
                  </div>
                </div>
                <p className="text-xs text-[var(--muted)] leading-relaxed pt-2">
                  Success rate excludes uncompleted/queued handoffs and unrecorded legacy entries without inventing defaults.
                </p>
              </div>
            </div>

            <SovereigntyPanel />
          </section>
        )}

        <section className="space-y-6">
          {/* Controls & Multi-Filter Bar */}
          <div className="glass-card p-6 bg-[var(--surface)] space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-6 gap-4 items-end">
              <div className="md:col-span-2 space-y-1.5">
                <label className="text-[10px] font-bold text-[var(--faint)] uppercase tracking-[0.2em]">
                  Search Executions
                </label>
                <input
                  type="text"
                  placeholder="Mission, command, ID, model, error..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full bg-[var(--background)] border border-[var(--border)] rounded-lg px-4 py-2.5 text-xs font-mono outline-none focus:border-[var(--primary)] text-[var(--foreground)] placeholder:text-[var(--faint)]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-[var(--faint)] uppercase tracking-[0.2em]">Date</label>
                <select
                  aria-label="Date range filter"
                  value={dateRange}
                  onChange={(e) => setDateRange(e.target.value as '24h' | '7d' | '30d' | 'all')}
                  className="w-full bg-[var(--background)] border border-[var(--border)] rounded-lg px-3 py-2.5 text-xs font-bold uppercase text-[var(--foreground)] outline-none"
                >
                  <option value="all">All Time</option>
                  <option value="24h">Last 24h</option>
                  <option value="7d">Last 7d</option>
                  <option value="30d">Last 30d</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-[var(--faint)] uppercase tracking-[0.2em]">Status</label>
                <select
                  aria-label="Status filter"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="w-full bg-[var(--background)] border border-[var(--border)] rounded-lg px-3 py-2.5 text-xs font-bold uppercase text-[var(--foreground)] outline-none"
                >
                  {uniqueStatuses.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-[var(--faint)] uppercase tracking-[0.2em]">Agent</label>
                <select
                  aria-label="Agent filter"
                  value={agentFilter}
                  onChange={(e) => setAgentFilter(e.target.value)}
                  className="w-full bg-[var(--background)] border border-[var(--border)] rounded-lg px-3 py-2.5 text-xs font-bold text-[var(--foreground)] outline-none"
                >
                  {uniqueAgents.map((a) => (
                    <option key={a} value={a}>
                      {a}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-[var(--faint)] uppercase tracking-[0.2em]">Skill / Sort</label>
                <div className="flex gap-2">
                  <select
                    aria-label="Skill filter"
                    value={skillFilter}
                    onChange={(e) => setSkillFilter(e.target.value)}
                    className="w-full bg-[var(--background)] border border-[var(--border)] rounded-lg px-2 py-2.5 text-xs font-bold text-[var(--foreground)] outline-none"
                  >
                    {uniqueSkills.map((sk) => (
                      <option key={sk} value={sk}>
                        {sk}
                      </option>
                    ))}
                  </select>
                  <select
                    aria-label="Sort order"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as 'DATE' | 'MISSION' | 'STATUS' | 'DURATION')}
                    className="bg-[var(--background)] border border-[var(--border)] rounded-lg px-2 py-2.5 text-xs font-bold text-[var(--primary)] outline-none"
                  >
                    <option value="DATE">Newest</option>
                    <option value="DURATION">Duration</option>
                    <option value="STATUS">Status</option>
                    <option value="MISSION">Mission</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          <div className="glass-card overflow-x-auto bg-[var(--surface)] shadow-lg">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[var(--surface)] border-b border-[var(--border)]">
                  <th className="px-6 py-4 text-[10px] uppercase tracking-[0.2em] font-bold text-[var(--muted)]">
                    Timestamp
                  </th>
                  <th className="px-6 py-4 text-[10px] uppercase tracking-[0.2em] font-bold text-[var(--muted)]">
                    Mission & Model
                  </th>
                  <th className="px-6 py-4 text-[10px] uppercase tracking-[0.2em] font-bold text-[var(--muted)]">
                    Exec / Validation
                  </th>
                  <th className="px-6 py-4 text-[10px] uppercase tracking-[0.2em] font-bold text-[var(--muted)]">
                    Duration / Retries
                  </th>
                  <th className="px-6 py-4 text-[10px] uppercase tracking-[0.2em] font-bold text-[var(--muted)]">
                    Agent
                  </th>
                </tr>
              </thead>
              <tbody className="text-sm">
                {isLoading ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-8 py-20 text-center text-[var(--faint)] font-bold uppercase tracking-widest animate-pulse"
                    >
                      Synchronizing Execution Ledger...
                    </td>
                  </tr>
                ) : (
                  filteredLogs.map((log) => <LogEntry key={log.execution_id} log={log} />)
                )}
                {!isLoading && filteredLogs.length === 0 && (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-8 py-20 text-center text-[var(--faint)] font-bold uppercase tracking-widest"
                    >
                      No Matching Execution Records Found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </>
  );
}

function StatCard({
  label,
  value,
  sub,
  status,
  icon,
}: {
  label: string;
  value: string;
  sub?: string;
  status?: string;
  icon?: React.ReactNode;
}) {
  return (
    <div className="glass-card p-6 bg-[var(--surface)] space-y-2 hover:border-[var(--primary)] transition-all">
      <div className="flex items-center justify-between">
        <span className="text-[10px] font-bold text-[var(--muted)] uppercase tracking-[0.2em]">{label}</span>
        {icon && <span className="opacity-70">{icon}</span>}
      </div>
      <div className="flex items-end justify-between">
        <h4 className={`text-2xl font-bold truncate pr-2 ${status === 'OPTIMAL' ? 'text-emerald-400' : 'text-[var(--foreground)]'}`}>
          {value}
        </h4>
      </div>
      {sub && <p className="text-xs text-[var(--faint)] font-medium">{sub}</p>}
    </div>
  );
}

function UsageBar({ label, percentage, count }: { label: string; percentage: number; count: number }) {
  return (
    <div className="space-y-2">
      <div className="flex justify-between text-xs font-bold uppercase tracking-widest">
        <span className="text-[var(--muted)]">{label}</span>
        <span className="text-[var(--primary)]">{count} OPS</span>
      </div>
      <div className="h-1.5 w-full bg-[var(--background)] rounded-full overflow-hidden">
        <div className="h-full bg-[var(--primary)] transition-all duration-700" style={{ width: `${percentage}%` }} />
      </div>
    </div>
  );
}

function LogEntry({ log }: { log: ExecutionRecord }) {
  const [isOpen, setIsOpen] = useState(false);
  const dateObj = log.timestamp ? new Date(log.timestamp) : null;
  const time = dateObj && !isNaN(dateObj.getTime())
    ? dateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })
    : '--:--';
  const dateAbbr = dateObj && !isNaN(dateObj.getTime())
    ? dateObj.toLocaleDateString([], { month: 'short', day: '2-digit' }).toUpperCase()
    : 'UNKNOWN';

  const durationText =
    typeof log.duration_ms === 'number' ? `${Math.round(log.duration_ms)} ms` : 'Unavailable';

  return (
    <>
      <tr
        onClick={() => setIsOpen(!isOpen)}
        className="border-b border-[var(--border)] hover:bg-[var(--background)] transition-all group cursor-pointer"
      >
        <td className="px-6 py-5 group-hover:text-[var(--primary)] transition-colors">
          <div className="flex items-center gap-3">
            {isOpen ? (
              <ChevronUp className="w-4 h-4 text-[var(--primary)]" />
            ) : (
              <ChevronDown className="w-4 h-4 text-[var(--muted)]" />
            )}
            <div className="flex flex-col">
              <span className="text-[10px] font-bold text-[var(--faint)] uppercase tracking-tighter">{dateAbbr}</span>
              <span className="font-mono text-xs text-[var(--muted)] group-hover:text-[var(--primary)]">{time}</span>
            </div>
          </div>
        </td>
        <td className="px-6 py-5">
          <div className="flex flex-col gap-1">
            <span className="font-bold text-[var(--foreground)]">{log.mission}</span>
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
              <span className="text-[var(--faint)]">ID:{log.execution_id}</span>
              <span className="text-[var(--primary)]/80 font-bold">SKILL:{log.skill}</span>
              {log.model && (
                <span className="px-1.5 py-0.5 rounded bg-[var(--background)] border border-[var(--border)] text-[var(--muted)]">
                  {log.provider ? `${log.provider}/` : ''}{log.model}
                </span>
              )}
            </div>
            {log.error_message && (
              <span className="text-xs font-mono text-rose-400 truncate max-w-md">{log.error_message}</span>
            )}
          </div>
        </td>
        <td className="px-6 py-5">
          <div className="flex flex-col items-start gap-1.5">
            <StatusBadge status={log.status} label={`EXEC: ${log.status}`} />
            <StatusBadge status={log.validation_status} label={`VAL: ${log.validation_status}`} />
          </div>
        </td>
        <td className="px-6 py-5 font-mono text-xs text-[var(--muted)]">
          <div>{durationText}</div>
          <div className="text-[10px] text-[var(--faint)] mt-1">
            Retries: {log.retry_count ?? 0} • Attempt #{log.attempt_number ?? 1}
          </div>
        </td>
        <td className="px-6 py-5">
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded-full bg-[var(--surface)] border border-[var(--border)] flex items-center justify-center text-[8px] font-bold text-[var(--muted)]">
              {(log.agent || 'U')[0]}
            </div>
            <span className="text-xs text-[var(--muted)] font-medium">{log.agent}</span>
          </div>
        </td>
      </tr>
      {isOpen && (
        <tr className="bg-[var(--background)]/50 border-b border-[var(--border)]">
          <td colSpan={5} className="p-0">
            <div className="px-10 py-6 border-l-2 border-[var(--primary)] ml-6 my-3 bg-[var(--surface)]/60 rounded-r-xl space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs">
                <div>
                  <span className="text-[var(--faint)] uppercase tracking-widest block">Execution Identity</span>
                  <p className="font-mono text-[var(--foreground)] mt-1">
                    {log.execution_id}
                    {log.parent_execution_id ? ` (parent: ${log.parent_execution_id})` : ''}
                  </p>
                  <p className="font-mono text-[var(--muted)] mt-0.5">Store: {log.source_store || 'live'}</p>
                </div>
                <div>
                  <span className="text-[var(--faint)] uppercase tracking-widest block">Model & Tokens</span>
                  <p className="font-mono text-[var(--foreground)] mt-1">
                    {log.model ? `${log.provider || 'unknown'} / ${log.model}` : 'Not recorded'}
                  </p>
                  <p className="font-mono text-[var(--muted)] mt-0.5">
                    {log.prompt_tokens != null || log.completion_tokens != null
                      ? `${log.prompt_tokens ?? 0} prompt / ${log.completion_tokens ?? 0} completion`
                      : 'No token record linked'}
                  </p>
                </div>
                <div>
                  <span className="text-[var(--faint)] uppercase tracking-widest block">Output Artifact</span>
                  {log.output_location ? (
                    <a
                      href={log.output_location.startsWith('/') || log.output_location.startsWith('http') ? log.output_location : `/${log.output_location}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 font-mono text-[var(--primary)] hover:underline mt-1"
                    >
                      {log.output_location}
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  ) : (
                    <p className="font-mono text-[var(--muted)] mt-1">None recorded</p>
                  )}
                </div>
              </div>

              {log.error_message && (
                <div className="p-3 rounded-lg bg-[var(--status-rose-bg)] border border-[var(--status-rose)]/30 text-xs font-mono text-rose-300">
                  Error: {log.error_message}
                </div>
              )}

              {log.events && log.events.length > 0 && (
                <div>
                  <span className="text-[var(--faint)] text-[10px] font-bold uppercase tracking-widest block mb-2">
                    Lifecycle Events ({log.events.length})
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {log.events.map((ev, i) => (
                      <div
                        key={i}
                        className="px-3 py-1.5 rounded bg-[var(--background)] border border-[var(--border)] text-[11px] font-mono"
                      >
                        <span className="text-[var(--primary)] font-bold">{ev.event_type}</span>
                        <span className="text-[var(--faint)] ml-2">{ev.timestamp_iso || ''}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {log.details && (
                <div>
                  <span className="text-[var(--faint)] text-[10px] font-bold uppercase tracking-widest block mb-1.5">
                    Metadata / Payload
                  </span>
                  <pre className="p-4 bg-black/40 rounded-lg text-xs font-mono text-[var(--muted)] whitespace-pre-wrap border border-white/5">
                    {log.details}
                  </pre>
                </div>
              )}
            </div>
          </td>
        </tr>
      )}
    </>
  );
}
