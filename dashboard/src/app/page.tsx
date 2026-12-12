'use client';

import Link from 'next/link';
import { StatusBadge } from './components/StatusBadge';
import { TokenWidget } from './components/TokenWidget';
import { motion, Variants } from 'framer-motion';
import { Terminal, LayoutGrid, Activity, Cpu, GitBranch, RefreshCw } from 'lucide-react';
import { useState, useEffect, useCallback } from 'react';
import dynamic from 'next/dynamic';
import { executeSwarmCommand } from './actions/chat';
import { useRouter } from 'next/navigation';
import { ThemeToggle } from './components/ThemeToggle';
import { DataMatrix } from './components/DataMatrix';
import { syncSystemMemory } from './actions/memory';

const NeuralGraph3D = dynamic(() => import('./components/NeuralGraph3D'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full bg-[var(--surface)] animate-pulse flex items-center justify-center text-[10px] font-mono text-[var(--muted)]">
      LOADING NEURAL VIEW...
    </div>
  ),
});

const container: Variants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.08 },
  },
};

const item: Variants = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 300, damping: 24 } },
};

interface StatsState {
  registry: number | null;
  missions: number | null;
  efficiency: number | null;
  liveTokens24h: number | null;
  uptime: string | null;
  topSkills: string[];
  memoryNodes: number | null;
}

interface ResourcesState {
  cpu?: { percent?: number; logical_cores?: number };
  memory?: { percent?: number; available_bytes?: number; total_bytes?: number };
  disk?: { percent?: number };
  gpu?: { available: boolean; devices?: { name: string; utilization_percent: number | null }[] };
  services?: { ollama?: { online: boolean; model_count: number } };
}

export default function Dashboard() {
  const [time, setTime] = useState<string>('--:--:--');
  const [stats, setStats] = useState<StatsState>({
    registry: null,
    missions: null,
    efficiency: null,
    liveTokens24h: null,
    uptime: null,
    topSkills: [],
    memoryNodes: null,
  });
  const [statsError, setStatsError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const [resources, setResources] = useState<ResourcesState | null>(null);
  const [resourcesError, setResourcesError] = useState<string | null>(null);

  const [commandQuery, setCommandQuery] = useState('');
  const [activeScenario, setActiveScenario] = useState<'command' | 'data'>('command');
  const router = useRouter();

  const [recentLogs, setRecentLogs] = useState<any[]>([]);
  const [logsError, setLogsError] = useState<string | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [syncMessage, setSyncMessage] = useState('');

  const handleSync = async () => {
    setSyncing(true);
    setSyncMessage('Syncing memory...');
    try {
      const res = await syncSystemMemory();
      setSyncMessage(res.success ? 'Memory Synced!' : 'Sync failed');
    } catch {
      setSyncMessage('Sync failed');
    }
    setTimeout(() => {
      setSyncing(false);
      setSyncMessage('');
    }, 3000);
  };

  const fetchStats = useCallback(async () => {
    try {
      const res = await fetch('/api/stats', { cache: 'no-store' });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || `HTTP ${res.status}`);
      setStats(data);
      setStatsError(null);
    } catch (e) {
      setStatsError(e instanceof Error ? e.message : 'Stats unavailable');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const fetchResources = useCallback(async () => {
    try {
      const res = await fetch('/api/telemetry/resources', { cache: 'no-store' });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.error || `HTTP ${res.status}`);
      setResources(json.data);
      setResourcesError(null);
    } catch (e) {
      setResourcesError(e instanceof Error ? e.message : 'Resources unavailable');
    }
  }, []);

  const fetchRecentLogs = useCallback(async () => {
    try {
      const res = await fetch('/api/logs', { cache: 'no-store' });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || `HTTP ${res.status}`);
      if (Array.isArray(data)) {
        setRecentLogs(data.slice(0, 3));
      }
      setLogsError(null);
    } catch (e) {
      setLogsError(e instanceof Error ? e.message : 'Logs unavailable');
    }
  }, []);

  useEffect(() => {
    setTime(new Date().toLocaleTimeString('en-GB'));
    const clockInterval = setInterval(() => {
      setTime(new Date().toLocaleTimeString('en-GB'));
    }, 1000);

    fetchStats();
    fetchResources();
    fetchRecentLogs();

    const statsInterval = setInterval(fetchStats, 30000);
    const resInterval = setInterval(fetchResources, 10000);
    const logsInterval = setInterval(fetchRecentLogs, 15000);

    return () => {
      clearInterval(clockInterval);
      clearInterval(statsInterval);
      clearInterval(resInterval);
      clearInterval(logsInterval);
    };
  }, [fetchStats, fetchResources, fetchRecentLogs]);

  const cpuPercent = resources?.cpu?.percent;
  const memPercent = resources?.memory?.percent;
  const diskPercent = resources?.disk?.percent;
  const gpuDevice = resources?.gpu?.available ? resources.gpu.devices?.[0] : undefined;
  const ollamaOnline = resources?.services?.ollama?.online;

  const engineBadgeStatus = statsError || resourcesError ? 'ERROR' : isLoading ? 'ACTIVE' : 'SYNCED';
  const engineBadgeLabel =
    statsError || resourcesError ? 'DEGRADED' : isLoading ? 'LOADING' : 'CONNECTED';

  return (
    <>
      <div className="atmospheric-orb orb-emerald"></div>
      <div className="atmospheric-orb orb-sapphire"></div>

      <div className="w-full h-full max-w-7xl mx-auto flex flex-col space-y-6 relative z-10 p-4 sm:p-6 lg:p-8">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex justify-between items-center bg-[var(--surface)] border border-[var(--border)] p-2 px-4 rounded-sm shadow-sm"
        >
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveScenario('command')}
              className={`flex items-center gap-2 px-4 py-2 rounded-sm text-[10px] uppercase font-bold tracking-widest font-mono transition-all ${
                activeScenario === 'command'
                  ? 'bg-[var(--primary)] text-[var(--background)] shadow-[0_0_10px_var(--primary-glow)]'
                  : 'text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-[var(--background)]'
              }`}
            >
              <LayoutGrid size={14} />
              Command Center
            </button>
            <button
              onClick={() => setActiveScenario('data')}
              className={`flex items-center gap-2 px-4 py-2 rounded-sm text-[10px] uppercase font-bold tracking-widest font-mono transition-all ${
                activeScenario === 'data'
                  ? 'bg-[var(--primary)] text-[var(--background)] shadow-[0_0_10px_var(--primary-glow)]'
                  : 'text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-[var(--background)]'
              }`}
            >
              <Activity size={14} />
              Data Matrix
            </button>
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={handleSync}
              disabled={syncing}
              className="text-[9px] font-bold font-mono px-3 py-1.5 bg-[var(--primary)]/10 border border-[var(--primary)]/30 text-[var(--primary)] hover:bg-[var(--primary)]/20 transition-all rounded-sm cursor-pointer disabled:opacity-50"
            >
              {syncing ? syncMessage.toUpperCase() : 'SYNC MEMORY'}
            </button>
            <div className="text-right hidden sm:block">
              <p className="text-[10px] font-bold text-[var(--faint)] uppercase tracking-widest mb-0.5 font-mono">
                Local Time
              </p>
              <p className="text-sm font-mono text-[var(--primary)] font-bold">{time}</p>
            </div>
            <ThemeToggle />
          </div>
        </motion.div>

        {activeScenario === 'command' ? (
          <>
            <motion.section
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex justify-between items-end border-b border-[var(--border)] pb-4 mt-2"
            >
              <div>
                <h2 className="text-4xl font-bold tracking-tight mb-2 text-[var(--foreground)] font-mono">
                  Command Center
                </h2>
                <div className="flex items-center gap-3">
                  <span className="text-[10px] font-bold text-[var(--muted)] uppercase tracking-widest font-mono">
                    Engine Status:
                  </span>
                  <StatusBadge status={engineBadgeStatus} label={engineBadgeLabel} />
                </div>
              </div>
              <Link
                href="/telemetry"
                className="text-[10px] font-bold font-mono text-[var(--primary)] hover:underline uppercase tracking-widest"
              >
                Execution Intelligence →
              </Link>
            </motion.section>

            <motion.div
              variants={container}
              initial="hidden"
              animate="show"
              className="grid grid-cols-1 md:grid-cols-12 gap-6 flex-1"
            >
              <div className="md:col-span-4 flex flex-col gap-6">
                <div className="grid grid-cols-2 gap-4">
                  <StatCard
                    label="Registry"
                    value={isLoading ? '...' : statsError ? 'ERR' : stats.registry != null ? String(stats.registry) : 'N/A'}
                    unit="Scripts"
                    trend={statsError ? 'error' : undefined}
                  />
                  <StatCard
                    label="Executions"
                    value={
                      isLoading
                        ? '...'
                        : statsError
                          ? 'ERR'
                          : stats.missions != null
                            ? String(stats.missions).padStart(2, '0')
                            : 'N/A'
                    }
                    unit="Logged"
                  />
                  <StatCard
                    label="Tokens 24h"
                    value={
                      isLoading
                        ? '...'
                        : statsError
                          ? 'ERR'
                          : stats.liveTokens24h != null
                            ? stats.liveTokens24h.toLocaleString()
                            : 'N/A'
                    }
                    unit="Live"
                  />
                  <StatCard
                    label="Memory Nodes"
                    value={
                      isLoading
                        ? '...'
                        : statsError
                          ? 'ERR'
                          : stats.memoryNodes != null
                            ? stats.memoryNodes.toLocaleString()
                            : 'N/A'
                    }
                    unit="Nodes"
                    trend={stats.memoryNodes != null ? 'active' : undefined}
                  />
                </div>

                <motion.div variants={item} className="h-48 relative group">
                  <TokenWidget />
                </motion.div>

                <motion.div
                  variants={item}
                  className="border border-[var(--border)] bg-[var(--surface)] p-5 rounded-sm space-y-4 hover:border-[var(--primary)] transition-all"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold text-[var(--primary)] uppercase tracking-widest font-mono flex items-center gap-2">
                      <Cpu className="w-3.5 h-3.5" /> Hardware Metrics (psutil)
                    </span>
                    <button
                      onClick={fetchResources}
                      title="Refresh hardware metrics"
                      className="text-[var(--muted)] hover:text-[var(--primary)]"
                    >
                      <RefreshCw className="w-3 h-3" />
                    </button>
                  </div>
                  {resourcesError ? (
                    <p className="text-[10px] font-mono text-rose-400">Error: {resourcesError}</p>
                  ) : !resources ? (
                    <p className="text-[10px] font-mono text-[var(--muted)]">Sampling host hardware...</p>
                  ) : (
                    <div className="space-y-3 font-mono text-xs">
                      <ResourceBar label="CPU Load" percent={cpuPercent} barClass="bg-emerald-500" />
                      <ResourceBar label="Memory Load" percent={memPercent} barClass="bg-blue-500" />
                      <ResourceBar label="Disk Usage" percent={diskPercent} barClass="bg-amber-500" />
                      <div className="flex justify-between text-[10px] text-[var(--muted)] pt-1 border-t border-[var(--border)]">
                        <span>GPU: {gpuDevice ? gpuDevice.name : 'Unavailable'}</span>
                        <span>
                          {gpuDevice && gpuDevice.utilization_percent != null
                            ? `${gpuDevice.utilization_percent}%`
                            : 'N/A'}
                        </span>
                      </div>
                      <div className="flex justify-between text-[10px] text-[var(--muted)]">
                        <span>Ollama</span>
                        <span className={ollamaOnline ? 'text-emerald-400' : 'text-rose-400'}>
                          {ollamaOnline ? `ONLINE (${resources.services?.ollama?.model_count ?? 0})` : 'OFFLINE'}
                        </span>
                      </div>
                    </div>
                  )}
                </motion.div>

                <motion.div
                  variants={item}
                  className="border border-[var(--border)] bg-[var(--surface)] p-5 rounded-sm space-y-3 hover:border-[var(--primary)] transition-all"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold text-[var(--primary)] uppercase tracking-widest font-mono flex items-center gap-2">
                      <GitBranch className="w-3.5 h-3.5" /> Recent Activity Stream
                    </span>
                    <Link href="/logs" className="text-[9px] font-mono text-[var(--muted)] hover:text-[var(--primary)]">
                      ALL →
                    </Link>
                  </div>
                  <div className="space-y-2 max-h-36 overflow-y-auto pr-1">
                    {logsError ? (
                      <p className="text-[10px] font-mono text-rose-400">{logsError}</p>
                    ) : recentLogs.length === 0 ? (
                      <p className="text-[10px] font-mono text-[var(--faint)]">No execution logs recorded yet.</p>
                    ) : (
                      recentLogs.map((log) => (
                        <div
                          key={log.execution_id || log.id}
                          className="p-2 bg-[var(--background)] border border-[var(--border)] rounded-sm text-[10px] font-mono space-y-1"
                        >
                          <div className="flex justify-between gap-2">
                            <span className="text-[var(--foreground)] truncate max-w-[150px] font-bold">
                              {log.mission}
                            </span>
                            <span
                              className={
                                log.status === 'SUCCESS' || log.status === 'COMPLETED'
                                  ? 'text-green-400'
                                  : log.status === 'QUEUED' || log.status === 'RUNNING'
                                    ? 'text-sky-400'
                                    : 'text-red-400'
                              }
                            >
                              {log.status}
                            </span>
                          </div>
                          <p className="text-[9px] text-[var(--muted)] truncate">
                            {log.skill} • VAL: {log.validation_status || 'UNVERIFIED'}
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                </motion.div>

                <motion.div
                  variants={item}
                  className="border border-[var(--border)] bg-[var(--surface)] p-5 flex flex-col gap-3 group hover:border-[var(--primary)] transition-all"
                >
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-bold text-[var(--primary)] uppercase tracking-widest font-mono">
                      Mobile Gateway Bot
                    </span>
                    <Link
                      href="/diagnostics"
                      className="text-[9px] font-bold text-[var(--primary)] uppercase tracking-widest hover:underline font-mono"
                    >
                      Check Env
                    </Link>
                  </div>
                  <p className="text-xs text-[var(--muted)] leading-relaxed font-mono">
                    Auth ID: <span className="text-[var(--foreground)]">Env Configured (TELEGRAM_USER_ID)</span>
                    <br />
                    Runner: <span className="text-[var(--muted)]">execution/telegram_bot.py</span>
                  </p>
                </motion.div>

                <motion.div
                  variants={item}
                  className="flex-1 min-h-[160px] border border-[var(--border)] bg-[var(--background)] p-0 flex flex-col relative overflow-hidden group hover:border-[var(--primary)] transition-colors"
                >
                  <Link
                    href="/telemetry"
                    className="absolute inset-0 z-20 cursor-pointer"
                    aria-label="Go to Telemetry Dashboard"
                  />
                  <div className="absolute top-4 left-4 z-10 pointer-events-none">
                    <span className="text-[10px] font-bold text-[var(--primary)] uppercase tracking-widest flex items-center gap-2 font-mono">
                      <span className="w-2 h-2 rounded-full bg-[var(--primary)] animate-pulse shadow-[0_0_8px_var(--primary-glow)]"></span>
                      Execution Intelligence [Expand]
                    </span>
                  </div>
                  <NeuralGraph3D />
                </motion.div>
              </div>

              <div className="md:col-span-8 flex flex-col gap-6">
                <motion.div variants={item} className="flex items-center justify-between border-b border-[var(--border)] pb-2">
                  <div className="flex items-center gap-4">
                    <h3 className="text-sm font-bold uppercase tracking-widest text-[var(--foreground)] font-mono">
                      Deployable Modules
                    </h3>
                  </div>
                  <Link href="/skills">
                    <button className="text-[10px] font-bold text-[var(--primary)] uppercase tracking-widest hover:underline font-mono">
                      VIEW ARMORY [↗]
                    </button>
                  </Link>
                </motion.div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  <SkillCard title="telemetry" desc="Live execution intelligence, tokens, QA, and hardware telemetry." category="INTEL" href="/telemetry" />
                  <SkillCard title="logs" desc="Canonical SQLite execution ledger with lifecycle tracing." category="AUDIT" href="/logs" />
                  <SkillCard title="chat" desc="Neural conversation and thought exploration hub." category="NEURAL" href="/chat" />
                  <SkillCard title="incubator" desc="Staging area for heuristics and multi-advisor council." category="CORE" href="/incubator" />
                  <SkillCard title="skill-studio" desc="Turn workflows into reusable agent skills." category="FORGE" href="/skill-studio" />
                  <SkillCard title="browser-bot" desc="Deploy local headless browser automation bots." category="AGENT" href="/browser-bot" />
                  <SkillCard title="academic" desc="Traverse and download scientific literature." category="RESEARCH" href="/academic" />
                  <SkillCard title="seo-analyzer" desc="Technical SEO discoverability audit dashboard." category="AUDIT" href="/seo-analyzer" />
                  <SkillCard title="audio-studio" desc="Multi-engine TTS synthesis workspace." category="AUDIO" href="/audio-studio" />
                  <SkillCard title="reel-studio" desc="Video assembly and narration studio." category="VIDEO" href="/reel-studio" />
                  <SkillCard title="fincept" desc="Simulated market analysis & portfolio workbench." category="FINANCE" href="/fincept" />
                  <SkillCard title="trading-agents" desc="Multi-agent quantitative market debate." category="QUANT" href="/trading-agents" />
                </div>

                <motion.div
                  variants={item}
                  className="mt-auto bg-[var(--background)] p-4 relative overflow-hidden group hover:border-[var(--primary)] transition-all border border-[var(--border)] rounded-sm space-y-3"
                >
                  <div className="flex items-center gap-4 relative z-10">
                    <Terminal className="w-5 h-5 text-[var(--primary)]" />
                    <div className="flex-1">
                      <input
                        type="text"
                        value={commandQuery}
                        onChange={(e) => setCommandQuery(e.target.value)}
                        onKeyDown={async (e) => {
                          if (e.key === 'Enter' && commandQuery.trim()) {
                            const res = await executeSwarmCommand(commandQuery);
                            const q = new URLSearchParams({ cmd: commandQuery });
                            if (res.executionId) q.set('exec', res.executionId);
                            router.push(`/chat?${q.toString()}`);
                          }
                        }}
                        placeholder="Queue command to /chat... (e.g., /learn)"
                        className="bg-transparent border-none outline-none w-full text-sm text-[var(--foreground)] placeholder:text-[var(--muted)] font-mono"
                      />
                    </div>
                    <button
                      onClick={async () => {
                        if (commandQuery.trim()) {
                          const res = await executeSwarmCommand(commandQuery);
                          const q = new URLSearchParams({ cmd: commandQuery });
                          if (res.executionId) q.set('exec', res.executionId);
                          router.push(`/chat?${q.toString()}`);
                        }
                      }}
                      className="flex items-center gap-2 px-2 py-1 rounded bg-[var(--surface)] border border-[var(--border)] hover:border-[var(--primary)] transition-all cursor-pointer"
                    >
                      <span className="text-[9px] font-bold text-[var(--primary)]">QUEUE</span>
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-2 text-[9px] font-mono text-[var(--muted)] pt-1">
                    <span>Quick commands:</span>
                    {['/grill-me', '/learn', '/schedule', '/audit'].map((cmd) => (
                      <button
                        key={cmd}
                        onClick={() => setCommandQuery(cmd)}
                        className="hover:text-[var(--primary)] hover:underline cursor-pointer"
                      >
                        {cmd}
                      </button>
                    ))}
                  </div>
                </motion.div>
              </div>
            </motion.div>
          </>
        ) : (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex-1">
            <DataMatrix />
          </motion.div>
        )}
      </div>
    </>
  );
}

function ResourceBar({
  label,
  percent,
  barClass,
}: {
  label: string;
  percent?: number;
  barClass: string;
}) {
  const safeVal = typeof percent === 'number' ? Math.max(0, Math.min(100, percent)) : null;
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-[10px] text-[var(--muted)]">
        <span>{label}</span>
        <span>{safeVal !== null ? `${safeVal.toFixed(1)}%` : 'N/A'}</span>
      </div>
      <div className="h-1 w-full bg-[var(--background)] rounded-full overflow-hidden">
        <div
          className={`h-full ${barClass} transition-all duration-500`}
          style={{ width: `${safeVal ?? 0}%` }}
        />
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  unit,
  trend,
}: {
  label: string;
  value: string;
  unit: string;
  trend?: string;
}) {
  return (
    <motion.div
      variants={item}
      whileHover={{ scale: 1.02 }}
      className="border border-[var(--border)] bg-[var(--surface)] p-4 group relative overflow-hidden hover:border-[var(--primary)] transition-all"
    >
      <div className="flex justify-between items-start mb-2">
        <p className="text-[9px] uppercase tracking-widest font-bold text-[var(--muted)] font-mono">{label}</p>
        {trend && (
          <span
            className={`text-[9px] font-bold font-mono ${
              trend === 'error' ? 'text-rose-400' : trend === 'optimal' ? 'text-[var(--primary)]' : 'text-[var(--status-blue)]'
            }`}
          >
            {trend}
          </span>
        )}
      </div>
      <div className="flex items-baseline gap-1 mt-1">
        <span className="text-2xl font-bold text-[var(--foreground)] font-mono tracking-tight">{value}</span>
        <span className="text-[10px] uppercase text-[var(--muted)] font-bold tracking-widest font-mono">{unit}</span>
      </div>
    </motion.div>
  );
}

function SkillCard({
  title,
  desc,
  category,
  href = '/skills',
}: {
  title: string;
  desc: string;
  category: string;
  href?: string;
}) {
  return (
    <motion.div
      variants={item}
      whileHover={{ scale: 1.02 }}
      className="border border-[var(--border)] bg-[var(--surface)] p-5 flex flex-col h-full group hover:border-[var(--primary)] transition-all cursor-pointer"
    >
      <div className="flex justify-between items-start mb-3">
        <div className="space-y-2">
          <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-[var(--background)] border border-[var(--border)] text-[var(--primary)] tracking-widest uppercase font-mono">
            {category}
          </span>
          <h4 className="font-bold text-sm text-[var(--foreground)] font-mono">{title}</h4>
        </div>
      </div>
      <p className="text-xs text-[var(--muted)] leading-relaxed mb-4 flex-1">{desc}</p>
      <Link href={href} className="mt-auto">
        <button className="w-full py-2 bg-[var(--background)] border border-[var(--border)] text-[10px] font-bold uppercase tracking-widest hover:border-[var(--primary)] hover:text-[var(--primary)] transition-all text-[var(--foreground)] font-mono shiny-button">
          OPEN
        </button>
      </Link>
    </motion.div>
  );
}
