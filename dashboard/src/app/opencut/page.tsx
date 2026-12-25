'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { Play, Square, ExternalLink, RefreshCw, Scissors, Terminal, AlertCircle } from 'lucide-react';

interface OpenCutStatus {
  installed: boolean;
  running: boolean;
  port: number;
  url: string;
  pid: number | null;
  logs: string;
}

export default function OpenCutPage() {
  const [status, setStatus] = useState<OpenCutStatus | null>(null);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [showLogs, setShowLogs] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [frameKey, setFrameKey] = useState(0);

  const pollStatus = useCallback(async () => {
    try {
      const res = await fetch('/api/opencut', { cache: 'no-store' });
      const data = await res.json();
      if (data.success) {
        setStatus(data);
        if (data.running) {
          setIsTransitioning(false);
        }
      }
    } catch {
      // ignore transient poll errors
    }
  }, []);

  useEffect(() => {
    pollStatus();
    const timer = setInterval(pollStatus, 2500);
    return () => clearInterval(timer);
  }, [pollStatus]);

  const handleAction = async (action: 'start' | 'stop') => {
    setErrorMsg(null);
    setIsTransitioning(true);
    try {
      const res = await fetch('/api/opencut', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action }),
      });
      const data = await res.json();
      if (!data.success) {
        setErrorMsg(data.error || 'Failed to control OpenCut process.');
        setIsTransitioning(false);
        return;
      }
      if (action === 'stop') {
        setIsTransitioning(false);
      }
      await pollStatus();
      if (data.status === 'running') {
        setFrameKey((k) => k + 1);
      }
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Request failed');
      setIsTransitioning(false);
    }
  };

  const isRunning = Boolean(status?.running);
  const isInstalled = Boolean(status?.installed);

  return (
    <div className="flex flex-col h-[calc(100vh-3rem)] gap-4">
      <header className="flex flex-wrap justify-between items-center gap-4 border-b border-[var(--border)] pb-4 shrink-0">
        <div>
          <span className="text-[10px] font-bold text-[var(--primary)] uppercase tracking-widest flex items-center gap-2 font-mono">
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                isRunning
                  ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.7)]'
                  : isTransitioning
                  ? 'bg-amber-400 animate-pulse'
                  : 'bg-[var(--muted)]'
              }`}
            />
            Studio Cockpit // OpenCut GUI (localhost:{status?.port ?? 3001})
          </span>
          <h1 className="text-xl font-black uppercase tracking-tight text-[var(--foreground)] mt-1 font-mono flex items-center gap-2">
            <Scissors className="w-5 h-5 text-[var(--primary)]" />
            OpenCut Video Editor
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`px-2.5 py-1 rounded-md text-[10px] font-mono font-bold uppercase border ${
              isRunning
                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                : isTransitioning
                ? 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                : 'bg-[var(--surface)] text-[var(--muted)] border-[var(--border)]'
            }`}
          >
            {isRunning ? 'ONLINE' : isTransitioning ? 'STARTING...' : 'STOPPED'}
          </span>

          {!isRunning ? (
            <button
              onClick={() => handleAction('start')}
              disabled={isTransitioning || !isInstalled}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--primary)] text-black font-bold text-xs uppercase tracking-wider hover:opacity-90 disabled:opacity-40 cursor-pointer transition-opacity"
            >
              <Play className="w-3.5 h-3.5" />
              {isTransitioning ? 'Starting...' : 'Start Editor'}
            </button>
          ) : (
            <>
              <button
                onClick={() => setFrameKey((k) => k + 1)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-[var(--foreground)] text-xs font-semibold hover:border-[var(--primary)] cursor-pointer transition-colors"
                title="Reload embedded OpenCut view"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Reload
              </button>
              <a
                href={status?.url || 'http://localhost:3001/projects'}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-[var(--foreground)] text-xs font-semibold hover:border-[var(--primary)] transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                Pop Out
              </a>
              <button
                onClick={() => handleAction('stop')}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-bold uppercase hover:bg-rose-500/20 cursor-pointer transition-colors"
              >
                <Square className="w-3.5 h-3.5" />
                Stop
              </button>
            </>
          )}

          <button
            onClick={() => setShowLogs((v) => !v)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-[var(--muted)] hover:text-[var(--foreground)] text-xs font-mono cursor-pointer transition-colors"
          >
            <Terminal className="w-3.5 h-3.5" />
            Logs
          </button>
        </div>
      </header>

      {errorMsg && (
        <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-mono shrink-0">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {showLogs && (
        <pre className="p-3 rounded-xl bg-black/60 border border-[var(--border)] text-[11px] font-mono text-emerald-300/90 max-h-40 overflow-auto shrink-0 whitespace-pre-wrap">
          {status?.logs || '[No OpenCut logs yet]'}
        </pre>
      )}

      <div className="flex-1 min-h-0 rounded-2xl border border-[var(--border)] bg-[var(--surface)] overflow-hidden relative">
        {isRunning ? (
          <iframe
            key={frameKey}
            src={status?.url || 'http://localhost:3001/projects'}
            title="OpenCut Video Editor"
            className="w-full h-full border-0 bg-black"
            allow="clipboard-read; clipboard-write; fullscreen"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-[var(--primary)]/10 border border-[var(--primary)]/30 flex items-center justify-center">
              <Scissors className="w-7 h-7 text-[var(--primary)]" />
            </div>
            <div className="max-w-md space-y-2">
              <h2 className="text-lg font-bold text-[var(--foreground)]">
                OpenCut Local Studio ({isInstalled ? 'Ready' : 'Installing...'})
              </h2>
              <p className="text-xs text-[var(--muted)] leading-relaxed">
                Runs the isolated OpenCut browser NLE on port {status?.port ?? 3001} using local IndexedDB & WebAssembly — zero Postgres or Docker required for timeline editing.
              </p>
            </div>
            <button
              onClick={() => handleAction('start')}
              disabled={isTransitioning || !isInstalled}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[var(--primary)] text-black font-bold text-xs uppercase tracking-wider hover:opacity-90 disabled:opacity-40 cursor-pointer transition-opacity"
            >
              <Play className="w-4 h-4" />
              {isTransitioning ? 'Booting OpenCut (:3001)...' : 'Launch OpenCut GUI'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
