'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import Link from 'next/link';
import {
  Activity,
  AlertTriangle,
  BarChart3,
  Clock,
  Cpu,
  Database,
  RefreshCw,
  Terminal,
  Zap,
  CheckCircle2,
  XCircle,
  ShieldCheck,
  ChevronDown,
  ChevronUp,
  ExternalLink,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { StatusBadge } from '../components/StatusBadge';
import { RecoverySection, type RecoveryData } from './RecoverySection';
import { HealthSection, type HealthTelemetryData } from './HealthSection';

type DateRange = '24h' | '7d' | '30d' | 'all';
type ChartMetric = 'total' | 'success' | 'failed' | 'tokens' | 'duration';
type ActiveTab = 'overview' | 'qa' | 'recovery' | 'health';

interface Envelope<T> {
  data: T | null;
  source: string | string[];
  lastUpdated: string;
  availability: string;
  error?: string;
}

interface OverviewData {
  executions: {
    total: number;
    successful: number;
    failed: number;
    success_rate: number | null;
    avg_duration_ms: number | null;
  };
  tokens: {
    total_records: number;
    reported_records: number;
    estimated_records: number;
    unavailable_records: number;
    legacy_mock_records_excluded: number;
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
  memory: { nodes: number | null; status: string };
  registry: { python_scripts: number };
  quality: {
    total_pieces: number;
    rendered_videos: number;
    structured_reports: number;
    passed_reviews?: number;
    failed_reviews?: number;
    total_historical_reviews?: number;
  };
  resources: {
    cpu_percent: number;
    memory_percent: number;
    disk_percent: number;
    uptime_seconds: number;
    gpu_available: boolean;
    ollama_online: boolean;
    ollama_models: number;
  };
  cost_tracking: { available: boolean; reason: string };
}

interface TokensData {
  summary: OverviewData['tokens'];
  by_model: {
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
  }[];
  daily: {
    period: string;
    executions: number;
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  }[];
  cost_tracking: { available: boolean; reason: string };
}

interface ExecutionsData {
  total: number;
  success_count: number;
  failed_count: number;
  queued_count: number;
  success_rate: number | null;
  avg_duration_ms: number | null;
  total_retries: number;
  records: {
    execution_id: string;
    mission: string;
    agent: string;
    skill: string;
    model?: string | null;
    status: string;
    validation_status: string;
    duration_ms?: number | null;
    retry_count?: number;
    timestamp?: string | null;
  }[];
}

interface ResourcesData {
  cpu: { percent: number; logical_cores?: number; physical_cores?: number };
  memory: { percent: number; used_bytes: number; available_bytes: number; total_bytes: number };
  disk: { percent: number; free_bytes: number; total_bytes: number };
  uptime_seconds: number;
  gpu: {
    available: boolean;
    availability: string;
    reason?: string;
    devices: {
      name: string;
      utilization_percent: number | null;
      memory_used_mb: number | null;
      memory_total_mb: number | null;
      temperature_c: number | null;
    }[];
  };
  services: {
    ollama: { online: boolean; url: string; model_count: number; models: string[]; error?: string };
  };
}

interface QaReport {
  piece: string;
  title?: string;
  style?: string | null;
  reviewed_at: string;
  execution_id?: string | null;
  video_resolution?: string;
  frames_decoded?: number;
  overall_pass: boolean;
  checks: {
    cuts?: { pass: boolean; total: number; on_grid_count: number; max_err_frames: number };
    pacing?: { hard_cuts: number; mean_segment_s: number; shortest_segment_s: number };
    text?: {
      pass: boolean;
      frames_sampled: number;
      cut_off_count: number;
      overlap_count: number;
      safe_zone_warning_count: number;
      issues?: { severity: string; kind: string; text: string; t0: number; t1: number }[];
    };
    flat_frames?: { pass: boolean; count: number };
    frame_consistency?: { loop_diff: number; typical_opening_diff: number };
    dead_beats?: {
      status: string;
      pass: boolean;
      median_diff: number;
      stretches?: { t0: number; t1: number; duration_s: number }[];
    };
    sound?: {
      lufs_integrated?: number | null;
      true_peak_dbfs?: number | null;
      silence_before_payoff_s?: number | null;
    };
  };
  render_performance?: {
    ms_per_frame?: number | null;
    export_duration_s?: number | null;
  } | null;
}

interface QualityData {
  pieces: {
    piece: string;
    title: string;
    style: string | null;
    has_render: boolean;
    review_sheets: string[];
    structured_report_available: boolean;
    overall_result: string;
    report: QaReport | null;
    links?: { video: string | null; phone_sheet: string | null };
  }[];
  history: {
    id: number;
    piece: string;
    execution_id?: string | null;
    reviewed_at: string;
    overall_pass: boolean;
    overall_result: string;
    safe_zone_warnings: number;
    cut_off_count: number;
    overlap_count: number;
    lufs_integrated?: number | null;
    true_peak_dbfs?: number | null;
    silence_before_payoff_s?: number | null;
    ms_per_frame?: number | null;
    failure_reasons: string[];
  }[];
  failure_frequencies: { reason: string; count: number }[];
  summary: {
    total_pieces: number;
    rendered_videos: number;
    with_review_sheets: number;
    structured_reports: number;
    passed_reviews: number;
    failed_reviews: number;
    total_historical_reviews: number;
    historical_passed: number;
    historical_failed: number;
  };
}

export default function ExecutionIntelligenceDashboard() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('overview');
  const [range, setRange] = useState<DateRange>('7d');
  const [chartMetric, setChartMetric] = useState<ChartMetric>('total');
  const [loading, setLoading] = useState(true);
  const [loadingQa, setLoadingQa] = useState(true);
  const [loadingRecovery, setLoadingRecovery] = useState(true);
  const [loadingHealth, setLoadingHealth] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const [overview, setOverview] = useState<Envelope<OverviewData> | null>(null);
  const [tokens, setTokens] = useState<Envelope<TokensData> | null>(null);
  const [executions, setExecutions] = useState<Envelope<ExecutionsData> | null>(null);
  const [resources, setResources] = useState<Envelope<ResourcesData> | null>(null);
  const [quality, setQuality] = useState<Envelope<QualityData> | null>(null);
  const [recovery, setRecovery] = useState<Envelope<RecoveryData> | null>(null);
  const [health, setHealth] = useState<Envelope<HealthTelemetryData> | null>(null);
  const [globalError, setGlobalError] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const sp = new URLSearchParams(window.location.search);
      const tab = sp.get('tab');
      if (tab === 'qa') setActiveTab('qa');
      else if (tab === 'recovery') setActiveTab('recovery');
      else if (tab === 'health') setActiveTab('health');
    }
  }, []);

  const fetchHealth = useCallback(async () => {
    setLoadingHealth(true);
    try {
      const res = await fetch('/api/telemetry/health', { cache: 'no-store' });
      const json = (await res.json()) as Envelope<HealthTelemetryData>;
      setHealth(json);
    } catch (err) {
      setHealth({
        data: null,
        source: '/api/telemetry/health',
        lastUpdated: new Date().toISOString(),
        availability: 'error',
        error: err instanceof Error ? err.message : 'Health check failed',
      });
    } finally {
      setLoadingHealth(false);
    }
  }, []);

  useEffect(() => {
    if (activeTab === 'health' && !health && !loadingHealth) {
      fetchHealth();
    }
  }, [activeTab, health, loadingHealth, fetchHealth]);

  const fetchTelemetry = useCallback(async (isManual = false) => {
    if (isManual) setRefreshing(true);
    setGlobalError(null);

    const errs: string[] = [];
    const fetchOne = async <T,>(
      url: string,
      onData: (json: Envelope<T>) => void,
      onDone?: () => void
    ) => {
      try {
        const res = await fetch(url, { cache: 'no-store' });
        const json = (await res.json()) as Envelope<T>;
        onData(json);
        if (!res.ok && json?.error) {
          errs.push(json.error);
          setGlobalError((prev) => prev || json.error || `HTTP ${res.status}`);
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Telemetry fetch failed';
        errs.push(msg);
        setGlobalError((prev) => prev || msg);
      } finally {
        onDone?.();
      }
    };

    try {
      await Promise.all([
        fetchOne<OverviewData>(`/api/telemetry/overview?range=${range}`, setOverview, () =>
          setLoading(false)
        ),
        fetchOne<TokensData>(`/api/telemetry/tokens?range=${range}`, setTokens),
        fetchOne<ExecutionsData>(`/api/telemetry/executions?range=${range}`, setExecutions),
        fetchOne<ResourcesData>(`/api/telemetry/resources`, setResources),
        fetchOne<QualityData>(`/api/telemetry/quality`, setQuality, () => setLoadingQa(false)),
        fetchOne<RecoveryData>(`/api/telemetry/recovery`, setRecovery, () =>
          setLoadingRecovery(false)
        ),
      ]);
      if (errs.length === 0) setGlobalError(null);
    } finally {
      setLoading(false);
      setLoadingQa(false);
      setLoadingRecovery(false);
      setRefreshing(false);
    }
  }, [range]);

  useEffect(() => {
    setLoading(true);
    setLoadingQa(true);
    setLoadingRecovery(true);
    fetchTelemetry(false);
  }, [fetchTelemetry]);

  const activitySeries = useMemo(() => {
    const map: Record<
      string,
      {
        date: string;
        total: number;
        success: number;
        failed: number;
        tokens: number;
        durationSum: number;
        durationCount: number;
        duration: number;
      }
    > = {};

    const ensure = (date: string) => {
      if (!map[date]) {
        map[date] = {
          date,
          total: 0,
          success: 0,
          failed: 0,
          tokens: 0,
          durationSum: 0,
          durationCount: 0,
          duration: 0,
        };
      }
      return map[date];
    };

    for (const rec of executions?.data?.records || []) {
      const day = rec.timestamp ? rec.timestamp.slice(0, 10) : null;
      if (!day) continue;
      const b = ensure(day);
      b.total += 1;
      const st = rec.status.toUpperCase();
      if (st === 'SUCCESS' || st === 'COMPLETED') b.success += 1;
      else if (st === 'FAILED' || st === 'ERROR') b.failed += 1;
      if (typeof rec.duration_ms === 'number') {
        b.durationSum += rec.duration_ms;
        b.durationCount += 1;
      }
    }

    for (const d of tokens?.data?.daily || []) {
      const b = ensure(d.period);
      b.tokens += d.total_tokens;
    }

    return Object.values(map)
      .map((b) => ({
        ...b,
        duration: b.durationCount > 0 ? Math.round(b.durationSum / b.durationCount) : 0,
      }))
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [executions, tokens]);

  const skillAnalytics = useMemo(() => {
    const map: Record<
      string,
      {
        skill: string;
        total: number;
        success: number;
        failed: number;
        retries: number;
        durSum: number;
        durCnt: number;
      }
    > = {};

    for (const r of executions?.data?.records || []) {
      const sk = r.skill || 'UNKNOWN';
      if (!map[sk]) {
        map[sk] = { skill: sk, total: 0, success: 0, failed: 0, retries: 0, durSum: 0, durCnt: 0 };
      }
      const item = map[sk];
      item.total += 1;
      const st = r.status.toUpperCase();
      if (st === 'SUCCESS' || st === 'COMPLETED') item.success += 1;
      else if (st === 'FAILED' || st === 'ERROR') item.failed += 1;
      if (typeof r.retry_count === 'number') item.retries += r.retry_count;
      if (typeof r.duration_ms === 'number') {
        item.durSum += r.duration_ms;
        item.durCnt += 1;
      }
    }

    return Object.values(map)
      .map((item) => {
        const denom = item.success + item.failed;
        return {
          ...item,
          successRate: denom > 0 ? Math.round((item.success / denom) * 100) : null,
          avgDurationMs: item.durCnt > 0 ? Math.round(item.durSum / item.durCnt) : null,
        };
      })
      .sort((a, b) => b.total - a.total);
  }, [executions]);

  const agentAnalytics = useMemo(() => {
    const map: Record<string, { agent: string; total: number; success: number; failed: number }> = {};
    for (const r of executions?.data?.records || []) {
      const ag = r.agent || 'UNKNOWN';
      if (!map[ag]) map[ag] = { agent: ag, total: 0, success: 0, failed: 0 };
      map[ag].total += 1;
      const st = r.status.toUpperCase();
      if (st === 'SUCCESS' || st === 'COMPLETED') map[ag].success += 1;
      else if (st === 'FAILED' || st === 'ERROR') map[ag].failed += 1;
    }
    return Object.values(map).sort((a, b) => b.total - a.total);
  }, [executions]);

  const ov = overview?.data;
  const rs = resources?.data;
  const tk = tokens?.data;
  const ex = executions?.data;
  const qa = quality?.data;

  const badgeStatus = globalError
    ? 'ERROR'
    : loading
      ? 'ACTIVE'
      : overview?.availability === 'partial'
        ? 'DEGRADED'
        : 'SYNCED';

  return (
    <div className="max-w-[1400px] mx-auto p-4 md:p-8 min-h-[calc(100vh-4rem)] space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <StatusBadge
              status={badgeStatus}
              label={
                globalError
                  ? 'BACKEND ERROR'
                  : loading
                    ? 'LOADING'
                    : `SOURCE: ${overview?.availability?.toUpperCase() || 'READY'}`
              }
            />
            <span className="text-[11px] font-mono text-[var(--muted)]">
              {overview?.lastUpdated
                ? `Updated ${new Date(overview.lastUpdated).toLocaleTimeString()}`
                : 'Awaiting telemetry'}
            </span>
          </div>
          <h1 className="text-4xl font-bold tracking-tighter text-[var(--foreground)]">
            Execution Intelligence
          </h1>
          <p className="text-sm text-[var(--muted)] max-w-2xl">
            Live execution telemetry, token accounting, objective media QA gates, and hardware metrics backed by{' '}
            <code className="font-mono text-xs">tokens.db</code> & <code className="font-mono text-xs">/api/telemetry/*</code>.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Sub-view switcher */}
          <div className="flex items-center gap-1 glass-card p-1 rounded-full">
            <button
              onClick={() => setActiveTab('overview')}
              className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest cursor-pointer ${
                activeTab === 'overview'
                  ? 'bg-[var(--primary)] text-black'
                  : 'text-[var(--muted)] hover:text-[var(--foreground)]'
              }`}
            >
              Overview & Activity
            </button>
              <button
                onClick={() => setActiveTab('qa')}
                className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest cursor-pointer flex items-center gap-1.5 ${
                  activeTab === 'qa'
                    ? 'bg-[var(--primary)] text-black'
                    : 'text-[var(--muted)] hover:text-[var(--foreground)]'
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                Quality Assurance {qa ? `(${qa.summary.historical_passed}P/${qa.summary.historical_failed}F)` : ''}
              </button>
              <button
                onClick={() => setActiveTab('recovery')}
                className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest cursor-pointer ${
                  activeTab === 'recovery'
                    ? 'bg-[var(--primary)] text-black'
                    : 'text-[var(--muted)] hover:text-[var(--foreground)]'
                }`}
              >
                Recovery & Improvements
              </button>
              <button
                onClick={() => setActiveTab('health')}
                className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest cursor-pointer ${
                  activeTab === 'health'
                    ? 'bg-[var(--primary)] text-black'
                    : 'text-[var(--muted)] hover:text-[var(--foreground)]'
                }`}
              >
                System Health
              </button>
          </div>

          <button
            onClick={() => {
              fetchTelemetry(true);
              if (activeTab === 'health') fetchHealth();
            }}
            disabled={refreshing}
            className="px-4 py-2 rounded-full border border-[var(--border)] bg-[var(--surface)] text-xs font-bold uppercase tracking-widest flex items-center gap-2 hover:border-[var(--primary)] cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </button>

          {activeTab === 'overview' && (
            <div className="flex items-center gap-1.5 glass-card p-1.5 rounded-full">
              {(['24h', '7d', '30d', 'all'] as const).map((r) => (
                <button
                  key={r}
                  onClick={() => setRange(r)}
                  className={`px-4 py-1.5 rounded-full text-xs font-bold tracking-widest uppercase transition-all cursor-pointer ${
                    range === r
                      ? 'bg-[var(--primary)] text-black'
                      : 'text-[var(--muted)] hover:text-[var(--foreground)]'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {globalError && (
        <div className="glass-card p-5 border border-[var(--status-rose)]/40 bg-[var(--status-rose-bg)] text-rose-300 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 text-xs font-mono">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>Telemetry backend error: {globalError}</span>
          </div>
          <button onClick={() => fetchTelemetry(true)} className="px-3 py-1 rounded border border-current text-xs font-mono">
            Retry
          </button>
        </div>
      )}

      {activeTab === 'qa' ? (
        <QualityAssuranceSection qa={qa} loading={loadingQa} availability={quality?.availability} />
      ) : activeTab === 'recovery' ? (
        <RecoverySection data={recovery?.data} loading={loadingRecovery} onReload={() => fetchTelemetry(true)} />
      ) : activeTab === 'health' ? (
        <HealthSection
          data={health?.data}
          loading={loadingHealth}
          error={health?.error}
          onReload={fetchHealth}
        />
      ) : (
        <>
          {/* 3.1 Overview KPIs */}
          {loading && !ov ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 animate-pulse">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="glass-card p-6 h-28 bg-[var(--surface)]" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              <KpiCard
                title="Total Executions"
                value={ov ? String(ov.executions.total) : 'Unavailable'}
                sub={`Range: ${range}`}
                icon={<Terminal className="w-4 h-4" />}
              />
              <KpiCard
                title="Successful"
                value={ov ? String(ov.executions.successful) : 'Unavailable'}
                sub="COMPLETED / SUCCESS"
                accent="text-emerald-400"
                icon={<CheckCircle2 className="w-4 h-4 text-emerald-400" />}
              />
              <KpiCard
                title="Failed"
                value={ov ? String(ov.executions.failed) : 'Unavailable'}
                sub="FAILED / ERROR"
                accent={ov && ov.executions.failed > 0 ? 'text-rose-400' : undefined}
                icon={<XCircle className="w-4 h-4 text-rose-400" />}
              />
              <KpiCard
                title="Success Rate"
                value={ov?.executions.success_rate != null ? `${ov.executions.success_rate}%` : 'N/A'}
                sub="Completed vs failed"
                icon={<Activity className="w-4 h-4" />}
              />
              <KpiCard
                title="Avg Duration"
                value={ov?.executions.avg_duration_ms != null ? `${ov.executions.avg_duration_ms} ms` : 'Unavailable'}
                sub="Recorded execution span"
                icon={<Clock className="w-4 h-4" />}
              />
              <KpiCard
                title="Live Tokens Consumed"
                value={ov ? ov.tokens.total_tokens.toLocaleString() : 'Unavailable'}
                sub={
                  ov
                    ? `${ov.tokens.reported_records} reported • ${ov.tokens.legacy_mock_records_excluded} seed excluded`
                    : 'tokens.db'
                }
                icon={<Zap className="w-4 h-4 text-cyan-400" />}
              />
              <KpiCard
                title="Estimated API Cost"
                value={ov?.cost_tracking.available ? '$0.00' : 'Unavailable'}
                sub={ov?.cost_tracking.available ? 'Configured rate cards' : 'Rate cards not configured'}
                icon={<Database className="w-4 h-4" />}
              />
              <KpiCard
                title="Local Services & Host"
                value={rs ? `CPU ${rs.cpu.percent}% / RAM ${rs.memory.percent}%` : 'Unavailable'}
                sub={
                  rs?.services.ollama.online
                    ? `Ollama ON (${rs.services.ollama.model_count} models)`
                    : 'Ollama OFFLINE'
                }
                icon={<Cpu className="w-4 h-4" />}
              />
            </div>
          )}

          {/* 3.2 Recharts Execution & Token Activity Chart */}
          <div className="glass-card p-6 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold tracking-tight flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-[var(--primary)]" />
                  Historical Execution & Token Activity
                </h2>
                <p className="text-xs font-mono text-[var(--muted)] mt-0.5">
                  Source: tokens.db (`executions` + `token_usage`) • Daily UTC buckets
                </p>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    ['total', 'Total Execs'],
                    ['success', 'Successful'],
                    ['failed', 'Failed'],
                    ['tokens', 'Tokens'],
                    ['duration', 'Avg Duration'],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    onClick={() => setChartMetric(key)}
                    className={`px-3 py-1 rounded text-[11px] font-mono uppercase cursor-pointer border ${
                      chartMetric === key
                        ? 'bg-[var(--primary)] text-black border-[var(--primary)] font-bold'
                        : 'bg-[var(--background)] text-[var(--muted)] border-[var(--border)] hover:text-[var(--foreground)]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="h-[300px] w-full">
              {activitySeries.length === 0 ? (
                <div className="h-full flex items-center justify-center text-xs font-mono text-[var(--muted)] border border-dashed border-[var(--border)] rounded-lg">
                  No historical execution or token records in the `{range}` window.
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  {chartMetric === 'tokens' || chartMetric === 'duration' ? (
                    <AreaChart data={activitySeries}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                      <XAxis dataKey="date" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                      <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} />
                      <Tooltip contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #334155', fontSize: 12 }} />
                      <Area
                        type="monotone"
                        dataKey={chartMetric}
                        stroke="#38bdf8"
                        fill="rgba(56, 189, 248, 0.18)"
                        strokeWidth={2}
                      />
                    </AreaChart>
                  ) : (
                    <BarChart data={activitySeries}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                      <XAxis dataKey="date" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                      <YAxis allowDecimals={false} tick={{ fill: '#94a3b8', fontSize: 11 }} />
                      <Tooltip contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #334155', fontSize: 12 }} />
                      <Bar
                        dataKey={chartMetric}
                        fill={chartMetric === 'failed' ? '#f43f5e' : '#22c55e'}
                        radius={[4, 4, 0, 0]}
                      />
                    </BarChart>
                  )}
                </ResponsiveContainer>
              )}
            </div>
          </div>

          {/* 3.3 Model & Token Analytics + 3.4 Agent & Skill Analytics */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="glass-card p-6 space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold tracking-tight">Model & Token Analytics</h3>
                  <p className="text-[11px] font-mono text-[var(--muted)]">
                    Source: tokens.db (`token_usage`, legacy seed rows excluded)
                  </p>
                </div>
                <span className="text-[10px] font-mono px-2 py-1 rounded bg-[var(--background)] border border-[var(--border)]">
                  {tokens?.availability?.toUpperCase() || 'UNKNOWN'}
                </span>
              </div>

              {tk && (
                <div className="grid grid-cols-3 gap-3 text-xs font-mono">
                  <div className="p-3 rounded bg-[var(--background)] border border-[var(--border)]">
                    <div className="text-[10px] text-[var(--muted)]">PROMPT TOKENS</div>
                    <div className="text-lg font-bold mt-1">{tk.summary.prompt_tokens.toLocaleString()}</div>
                  </div>
                  <div className="p-3 rounded bg-[var(--background)] border border-[var(--border)]">
                    <div className="text-[10px] text-[var(--muted)]">COMPLETION</div>
                    <div className="text-lg font-bold mt-1">{tk.summary.completion_tokens.toLocaleString()}</div>
                  </div>
                  <div className="p-3 rounded bg-[var(--background)] border border-[var(--border)]">
                    <div className="text-[10px] text-[var(--muted)]">ESTIMATED COST</div>
                    <div className="text-xs font-bold mt-1.5 text-[var(--muted)]">
                      {ov?.cost_tracking.available ? '$0.00' : 'Rate cards N/A'}
                    </div>
                  </div>
                </div>
              )}

              {!tk || tk.by_model.length === 0 ? (
                <div className="p-6 text-center text-xs font-mono text-[var(--muted)] border border-dashed border-[var(--border)] rounded">
                  No live model token records logged in `{range}`. Invoke local Ollama chat or `token_tracker.log_tokens()` to populate.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs font-mono">
                    <thead>
                      <tr className="border-b border-[var(--border)] text-[var(--muted)]">
                        <th className="py-2 pr-3">Model</th>
                        <th className="py-2 px-2">Calls</th>
                        <th className="py-2 px-2">Prompt</th>
                        <th className="py-2 px-2">Completion</th>
                        <th className="py-2 pl-2 text-right">Avg / Call</th>
                      </tr>
                    </thead>
                    <tbody>
                      {tk.by_model.map((m) => (
                        <tr key={m.model} className="border-b border-[var(--border)]/50">
                          <td className="py-2 pr-3 font-bold">
                            {m.model}
                            <span className="text-[10px] text-[var(--faint)] ml-1.5">({m.provider})</span>
                          </td>
                          <td className="py-2 px-2">{m.executions}</td>
                          <td className="py-2 px-2">{m.prompt_tokens.toLocaleString()}</td>
                          <td className="py-2 px-2">{m.completion_tokens.toLocaleString()}</td>
                          <td className="py-2 pl-2 text-right">
                            {m.avg_tokens_per_execution != null ? m.avg_tokens_per_execution.toLocaleString() : 'Unavailable'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="glass-card p-6 space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold tracking-tight">Agent & Skill Analytics</h3>
                  <p className="text-[11px] font-mono text-[var(--muted)]">
                    Source: tokens.db (`executions`) • Range: {range}
                  </p>
                </div>
                <span className="text-[10px] font-mono px-2 py-1 rounded bg-[var(--background)] border border-[var(--border)]">
                  {skillAnalytics.length} SKILLS
                </span>
              </div>

              {skillAnalytics.length === 0 ? (
                <div className="p-6 text-center text-xs font-mono text-[var(--muted)] border border-dashed border-[var(--border)] rounded">
                  No skill invocations recorded in `{range}`. Try switching filter to `ALL`.
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs font-mono">
                      <thead>
                        <tr className="border-b border-[var(--border)] text-[var(--muted)]">
                          <th className="py-2 pr-3">Skill</th>
                          <th className="py-2 px-2">Runs</th>
                          <th className="py-2 px-2">Pass Rate</th>
                          <th className="py-2 px-2">Avg Dur</th>
                          <th className="py-2 pl-2 text-right">Retries</th>
                        </tr>
                      </thead>
                      <tbody>
                        {skillAnalytics.slice(0, 8).map((s) => (
                          <tr key={s.skill} className="border-b border-[var(--border)]/50">
                            <td className="py-2 pr-3 font-bold text-[var(--primary)]">{s.skill}</td>
                            <td className="py-2 px-2">{s.total}</td>
                            <td className="py-2 px-2">{s.successRate != null ? `${s.successRate}%` : 'Insufficient data'}</td>
                            <td className="py-2 px-2">{s.avgDurationMs != null ? `${s.avgDurationMs} ms` : '—'}</td>
                            <td className="py-2 pl-2 text-right">{s.retries}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div className="pt-2 border-t border-[var(--border)]">
                    <span className="text-[10px] font-mono uppercase tracking-widest text-[var(--muted)] block mb-2">
                      Top Agents
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {agentAnalytics.slice(0, 6).map((a) => (
                        <div
                          key={a.agent}
                          className="px-3 py-1.5 rounded bg-[var(--background)] border border-[var(--border)] text-xs font-mono"
                        >
                          <span className="font-bold">{a.agent}</span>
                          <span className="text-[var(--muted)] ml-2">
                            {a.total} ({a.success} ok / {a.failed} err)
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* 3.5 Recent Execution Activity */}
          <div className="glass-card p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold tracking-tight">Recent Execution Activity</h3>
                <p className="text-[11px] font-mono text-[var(--muted)]">
                  Displays both execution status and independent validation status
                </p>
              </div>
              <Link href="/logs" className="text-xs font-mono text-[var(--primary)] hover:underline">
                View Full Execution Ledger →
              </Link>
            </div>

            {!ex || ex.records.length === 0 ? (
              <div className="p-6 text-center text-xs font-mono text-[var(--muted)] border border-dashed border-[var(--border)] rounded">
                No executions found in `{range}`. Switch range to `ALL` or run a mission.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[var(--border)] text-[var(--muted)] font-mono uppercase text-[10px]">
                      <th className="py-2 pr-3">Time</th>
                      <th className="py-2 px-3">Mission</th>
                      <th className="py-2 px-3">Agent / Skill</th>
                      <th className="py-2 px-3">Model</th>
                      <th className="py-2 px-3">Exec Status</th>
                      <th className="py-2 px-3">Validation</th>
                      <th className="py-2 pl-3 text-right">Duration</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ex.records.slice(0, 10).map((r) => (
                      <tr key={r.execution_id} className="border-b border-[var(--border)]/50 hover:bg-[var(--background)]">
                        <td className="py-3 pr-3 font-mono text-[var(--muted)] whitespace-nowrap">
                          {r.timestamp ? r.timestamp.replace('T', ' ').slice(0, 19) : 'Unknown'}
                        </td>
                        <td className="py-3 px-3 font-medium">
                          <Link href="/logs" className="hover:text-[var(--primary)] hover:underline">
                            {r.mission}
                          </Link>
                        </td>
                        <td className="py-3 px-3 font-mono text-[var(--muted)]">
                          {r.agent} / {r.skill}
                        </td>
                        <td className="py-3 px-3 font-mono text-[var(--muted)]">{r.model || '—'}</td>
                        <td className="py-3 px-3">
                          <StatusBadge status={r.status} />
                        </td>
                        <td className="py-3 px-3">
                          <StatusBadge status={r.validation_status} />
                        </td>
                        <td className="py-3 pl-3 text-right font-mono text-[var(--muted)]">
                          {typeof r.duration_ms === 'number' ? `${Math.round(r.duration_ms)} ms` : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}

function QualityAssuranceSection({
  qa,
  loading,
  availability,
}: {
  qa: QualityData | null | undefined;
  loading: boolean;
  availability?: string;
}) {
  const [expandedPiece, setExpandedPiece] = useState<string | null>(null);

  if (loading && !qa) {
    return (
      <div className="glass-card p-10 text-center font-mono text-xs text-[var(--muted)] animate-pulse">
        Loading Quality Assurance reports...
      </div>
    );
  }

  if (!qa) {
    return (
      <div className="glass-card p-10 text-center font-mono text-xs text-rose-400">
        Quality Assurance telemetry unavailable.
      </div>
    );
  }

  const trendData = [...qa.history]
    .reverse()
    .map((h) => ({
      name: `${h.piece} (${h.reviewed_at.slice(11, 16)})`,
      passed: h.overall_pass ? 1 : 0,
      failed: h.overall_pass ? 0 : 1,
    }));

  return (
    <div className="space-y-6">
      {/* KPI Wall */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <KpiCard
          title="Total QA Reviews"
          value={String(qa.summary.total_historical_reviews)}
          sub={`Source availability: ${availability || 'unknown'}`}
          icon={<ShieldCheck className="w-4 h-4 text-[var(--primary)]" />}
        />
        <KpiCard
          title="Passed Reviews"
          value={String(qa.summary.historical_passed)}
          sub="All required gates passed"
          accent="text-emerald-400"
          icon={<CheckCircle2 className="w-4 h-4 text-emerald-400" />}
        />
        <KpiCard
          title="Failed Reviews"
          value={String(qa.summary.historical_failed)}
          sub="Cut, text, flat-frame, or arc fail"
          accent={qa.summary.historical_failed > 0 ? 'text-rose-400' : undefined}
          icon={<XCircle className="w-4 h-4 text-rose-400" />}
        />
        <KpiCard
          title="Structured Pieces"
          value={`${qa.summary.structured_reports} / ${qa.summary.total_pieces}`}
          sub={`${qa.summary.rendered_videos} MP4 renders on disk`}
          icon={<Database className="w-4 h-4" />}
        />
      </div>

      {/* Historical Pass/Fail Trend + Failure Frequency */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-card p-6 space-y-4">
          <h3 className="text-base font-bold tracking-tight">Historical QA Pass / Fail Runs</h3>
          {trendData.length === 0 ? (
            <div className="h-[220px] flex items-center justify-center text-xs font-mono text-[var(--muted)] border border-dashed border-[var(--border)] rounded">
              Run `node skills/media-and-video/animate/tools/review.mjs pieces/&lt;name&gt;` to populate trend history.
            </div>
          ) : (
            <div className="h-[220px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={trendData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                  <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 10 }} />
                  <YAxis allowDecimals={false} tick={{ fill: '#94a3b8', fontSize: 10 }} />
                  <Tooltip contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #334155', fontSize: 12 }} />
                  <Bar dataKey="passed" stackId="a" fill="#22c55e" />
                  <Bar dataKey="failed" stackId="a" fill="#f43f5e" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="glass-card p-6 space-y-4">
          <h3 className="text-base font-bold tracking-tight">Most Frequent Failure Categories</h3>
          {qa.failure_frequencies.length === 0 ? (
            <div className="h-[220px] flex items-center justify-center text-xs font-mono text-[var(--muted)] border border-dashed border-[var(--border)] rounded">
              Zero structured QA failure reasons recorded across ingested runs.
            </div>
          ) : (
            <div className="space-y-3">
              {qa.failure_frequencies.map((f) => (
                <div
                  key={f.reason}
                  className="flex items-center justify-between p-3 rounded bg-[var(--background)] border border-[var(--border)] text-xs font-mono"
                >
                  <span className="text-rose-300 font-bold">{f.reason}</span>
                  <span>{f.count} occurrence(s)</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Per-Piece Quality Inventory with Expandable Breakdown */}
      <div className="glass-card p-6 space-y-4">
        <div>
          <h3 className="text-base font-bold tracking-tight">Production Piece QA Matrix</h3>
          <p className="text-xs font-mono text-[var(--muted)] mt-0.5">
            Click any reviewed piece to inspect cut accuracy, text containment, LUFS loudness, dead beats, and render throughput.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--border)] text-[var(--muted)] font-mono uppercase text-[10px]">
                <th className="py-2 pr-3">Piece</th>
                <th className="py-2 px-3">Style</th>
                <th className="py-2 px-3">Validation Result</th>
                <th className="py-2 px-3">Loudness / Peak</th>
                <th className="py-2 px-3">Text Issues</th>
                <th className="py-2 pl-3 text-right">Artifacts</th>
              </tr>
            </thead>
            <tbody>
              {qa.pieces.map((p) => {
                const isOpen = expandedPiece === p.piece;
                const rep = p.report;
                const text = rep?.checks?.text;
                const sound = rep?.checks?.sound;

                return (
                  <FragmentRow
                    key={p.piece}
                    piece={p}
                    isOpen={isOpen}
                    onToggle={() => setExpandedPiece(isOpen ? null : p.piece)}
                    text={text}
                    sound={sound}
                    rep={rep}
                  />
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function FragmentRow({
  piece,
  isOpen,
  onToggle,
  text,
  sound,
  rep,
}: {
  piece: QualityData['pieces'][number];
  isOpen: boolean;
  onToggle: () => void;
  text: QaReport['checks']['text'] | undefined;
  sound: QaReport['checks']['sound'] | undefined;
  rep: QaReport | null;
}) {
  return (
    <>
      <tr
        onClick={onToggle}
        className="border-b border-[var(--border)]/60 hover:bg-[var(--background)] cursor-pointer"
      >
        <td className="py-3 pr-3">
          <div className="flex items-center gap-2">
            {isOpen ? <ChevronUp className="w-3.5 h-3.5 text-[var(--primary)]" /> : <ChevronDown className="w-3.5 h-3.5 text-[var(--muted)]" />}
            <div>
              <div className="font-bold text-[var(--foreground)]">{piece.title}</div>
              <div className="font-mono text-[10px] text-[var(--muted)]">{piece.piece}</div>
            </div>
          </div>
        </td>
        <td className="py-3 px-3 font-mono text-[var(--muted)]">{piece.style || '—'}</td>
        <td className="py-3 px-3">
          <StatusBadge
            status={
              piece.overall_result === 'PASS'
                ? 'PASS'
                : piece.overall_result === 'FAIL'
                  ? 'FAIL'
                  : 'UNVERIFIED'
            }
            label={piece.overall_result}
          />
        </td>
        <td className="py-3 px-3 font-mono text-[var(--muted)]">
          {sound?.lufs_integrated != null
            ? `${sound.lufs_integrated} LUFS / ${sound.true_peak_dbfs ?? '-'} dBFS`
            : 'Not parsed'}
        </td>
        <td className="py-3 px-3 font-mono text-[var(--muted)]">
          {text
            ? `${text.cut_off_count} cut / ${text.overlap_count} ovl / ${text.safe_zone_warning_count} sz`
            : 'No JSON'}
        </td>
        <td className="py-3 pl-3 text-right font-mono space-x-2" onClick={(e) => e.stopPropagation()}>
          {piece.links?.video && (
            <a href={piece.links.video} target="_blank" rel="noreferrer" className="text-[var(--primary)] hover:underline inline-flex items-center gap-1">
              MP4 <ExternalLink className="w-3 h-3" />
            </a>
          )}
          {piece.links?.phone_sheet && (
            <a href={piece.links.phone_sheet} target="_blank" rel="noreferrer" className="text-sky-400 hover:underline inline-flex items-center gap-1">
              Sheet <ExternalLink className="w-3 h-3" />
            </a>
          )}
          {!piece.links?.video && !piece.links?.phone_sheet && <span className="text-[var(--faint)]">—</span>}
        </td>
      </tr>
      {isOpen && (
        <tr className="bg-[var(--background)]/60 border-b border-[var(--border)]">
          <td colSpan={6} className="p-4">
            {!rep ? (
              <div className="text-xs font-mono text-[var(--muted)]">
                Structured QA JSON not yet generated for `{piece.piece}` ({piece.review_sheets.length} JPG sheet(s) on disk). Run{' '}
                <code>node skills/media-and-video/animate/tools/review.mjs pieces/{piece.piece}</code> to emit <code>review/report.json</code>.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-mono">
                <div className="p-3 rounded bg-[var(--surface)] border border-[var(--border)] space-y-1">
                  <div className="text-[10px] text-[var(--muted)] uppercase">Cuts & Pacing</div>
                  <div>On grid: {rep.checks.cuts?.on_grid_count ?? 0} / {rep.checks.cuts?.total ?? 0}</div>
                  <div>Max cut err: {rep.checks.cuts?.max_err_frames ?? 0} frames</div>
                  <div>Mean shot: {rep.checks.pacing?.mean_segment_s ?? '-'}s • Shortest: {rep.checks.pacing?.shortest_segment_s ?? '-'}s</div>
                  <div>Reviewed: {rep.reviewed_at}</div>
                </div>
                <div className="p-3 rounded bg-[var(--surface)] border border-[var(--border)] space-y-1">
                  <div className="text-[10px] text-[var(--muted)] uppercase">Text, Dead Beats & Frames</div>
                  <div>Frames sampled: {text?.frames_sampled ?? '-'}</div>
                  <div>Flat frames: {rep.checks.flat_frames?.count ?? 0} • Loop diff: {rep.checks.frame_consistency?.loop_diff ?? '-'}</div>
                  <div>Dead beats: {rep.checks.dead_beats?.status || '-'} (median diff {rep.checks.dead_beats?.median_diff ?? '-'})</div>
                  {text?.issues && text.issues.length > 0 && (
                    <div className="text-rose-300 pt-1">
                      Issues: {text.issues.map((i) => `${i.kind} (${i.text})`).join('; ')}
                    </div>
                  )}
                </div>
                <div className="p-3 rounded bg-[var(--surface)] border border-[var(--border)] space-y-1">
                  <div className="text-[10px] text-[var(--muted)] uppercase">Audio & Render Perf</div>
                  <div>Loudness: {sound?.lufs_integrated ?? '-'} LUFS • Peak: {sound?.true_peak_dbfs ?? '-'} dBFS</div>
                  <div>Silence before payoff: {sound?.silence_before_payoff_s ?? '-'}s</div>
                  <div>
                    Render throughput: {rep.render_performance?.ms_per_frame != null ? `${rep.render_performance.ms_per_frame} ms/frame` : 'Not logged in export-meta.json'}
                  </div>
                  <div>Linked Execution ID: {rep.execution_id || 'Standalone CLI run'}</div>
                </div>
              </div>
            )}
          </td>
        </tr>
      )}
    </>
  );
}

function KpiCard({
  title,
  value,
  sub,
  icon,
  accent,
}: {
  title: string;
  value: string;
  sub: string;
  icon: React.ReactNode;
  accent?: string;
}) {
  return (
    <div className="glass-card p-5 flex flex-col justify-between space-y-2">
      <div className="flex items-center justify-between text-[var(--muted)]">
        <span className="text-[10px] font-bold uppercase tracking-[0.18em]">{title}</span>
        {icon}
      </div>
      <div className={`text-2xl font-bold font-mono tracking-tight ${accent || 'text-[var(--foreground)]'}`}>
        {value}
      </div>
      <div className="text-[11px] font-mono text-[var(--muted)] truncate">{sub}</div>
    </div>
  );
}
