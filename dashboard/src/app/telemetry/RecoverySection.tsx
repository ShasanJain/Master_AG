'use client';

import { useState } from 'react';
import { RotateCcw, AlertTriangle, CheckCircle2, XCircle, Plus, Wrench } from 'lucide-react';
import { StatusBadge } from '../components/StatusBadge';

export interface RecoveryData {
  failure_analysis: {
    total_failures_recorded: number;
    failure_categories: { category: string; count: number }[];
    repeated_failure_skills: { skill: string; runs: number; failures: number; retries: number }[];
    model_failures: { model: string; failures: number; categories: Record<string, number> }[];
    avg_attempts_to_completion: number | null;
    manual_intervention_tasks: {
      execution_id: string;
      mission_name: string;
      skill_name: string;
      status: string;
      validation_status: string;
      retry_count: number;
      error_message?: string | null;
      timestamp?: string | null;
    }[];
    causation_disclaimer: string;
  };
  retry_chains: {
    root_execution_id: string;
    mission_name: string;
    skill_name: string;
    attempts_count: number;
    final_status: string;
    final_validation_status: string;
    attempts: {
      execution_id: string;
      attempt_number: number;
      status: string;
      validation_status: string;
      failure_reason?: string | null;
      correction_instruction?: string | null;
      timestamp?: string | null;
    }[];
  }[];
  improvement_log: {
    id: string;
    target_scope: string;
    target_path?: string | null;
    observation: string;
    evidence: string;
    proposed_change: string;
    approval_status: string;
    approved_by?: string | null;
    approved_at_iso?: string | null;
    approved_action?: string | null;
    measured_result?: string | null;
    baseline_metric?: string | null;
    post_metric?: string | null;
    created_at_iso?: string | null;
  }[];
}

export function RecoverySection({
  data,
  loading,
  onReload,
}: {
  data: RecoveryData | null | undefined;
  loading: boolean;
  onReload: () => Promise<void>;
}) {
  const [showForm, setShowForm] = useState(false);
  const [observation, setObservation] = useState('');
  const [evidence, setEvidence] = useState('');
  const [proposedChange, setProposedChange] = useState('');
  const [targetScope, setTargetScope] = useState('pipeline');
  const [baselineMetric, setBaselineMetric] = useState('');
  const [reviewerName, setReviewerName] = useState('Operator');
  const [actionError, setActionError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [measureText, setMeasureText] = useState<Record<string, string>>({});

  if (loading && !data) {
    return (
      <div className="glass-card p-10 text-center font-mono text-xs text-[var(--muted)] animate-pulse">
        Loading recovery & failure intelligence...
      </div>
    );
  }

  if (!data) {
    return (
      <div className="glass-card p-10 text-center font-mono text-xs text-rose-400">
        Recovery intelligence unavailable.
      </div>
    );
  }

  const fa = data.failure_analysis;

  const submitProposal = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionError(null);
    setBusyId('new');
    try {
      const res = await fetch('/api/telemetry/recovery', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'propose_improvement',
          observation,
          evidence,
          proposed_change: proposedChange,
          target_scope: targetScope,
          baseline_metric: baselineMetric || null,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.error || `HTTP ${res.status}`);
      setObservation('');
      setEvidence('');
      setProposedChange('');
      setBaselineMetric('');
      setShowForm(false);
      await onReload();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Proposal failed');
    } finally {
      setBusyId(null);
    }
  };

  const reviewProposal = async (id: string, decision: 'approve_improvement' | 'reject_improvement') => {
    setActionError(null);
    setBusyId(id);
    try {
      const res = await fetch('/api/telemetry/recovery', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: decision,
          proposal_id: id,
          approved_by: reviewerName,
          approved_action:
            decision === 'approve_improvement'
              ? `Approved by ${reviewerName} for tracked implementation`
              : `Rejected by ${reviewerName}`,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.error || `HTTP ${res.status}`);
      await onReload();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Review update failed');
    } finally {
      setBusyId(null);
    }
  };

  const submitMeasuredResult = async (id: string) => {
    const val = (measureText[id] || '').trim();
    if (!val) {
      setActionError('Enter a measured result before recording.');
      return;
    }
    setActionError(null);
    setBusyId(id);
    try {
      const res = await fetch('/api/telemetry/recovery', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'record_result',
          proposal_id: id,
          measured_result: val,
          mark_applied: true,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.error || `HTTP ${res.status}`);
      await onReload();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Result recording failed');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      {actionError && (
        <div className="p-4 rounded border border-rose-500/40 bg-rose-500/10 text-rose-300 text-xs font-mono flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{actionError}</span>
        </div>
      )}

      {/* 5.2 Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <SummaryTile label="Recorded Failures" value={String(fa.total_failures_recorded)} sub="EXEC ERROR/FAILED or VAL FAIL" />
        <SummaryTile
          label="Avg Attempts to Completion"
          value={fa.avg_attempts_to_completion != null ? String(fa.avg_attempts_to_completion) : 'N/A'}
          sub={`${data.retry_chains.length} retry chain(s) logged`}
        />
        <SummaryTile
          label="Skills w/ Failures or Retries"
          value={String(fa.repeated_failure_skills.length)}
          sub="Empirical co-occurrence counts"
        />
        <SummaryTile
          label="Manual Intervention Queue"
          value={String(fa.manual_intervention_tasks.length)}
          sub="Flagged or >= 2 retries"
        />
      </div>

      {/* Causation Guardrail Banner */}
      <div className="glass-card p-4 border-l-4 border-[var(--status-blue)] text-xs font-mono text-[var(--muted)]">
        {fa.causation_disclaimer}
      </div>

      {/* Failure Categories, Skills, and Models */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="glass-card p-6 space-y-4">
          <h3 className="text-base font-bold tracking-tight">Failure Categories</h3>
          {fa.failure_categories.length === 0 ? (
            <p className="text-xs font-mono text-[var(--muted)]">No failure categories recorded.</p>
          ) : (
            <div className="space-y-2">
              {fa.failure_categories.map((c) => (
                <div key={c.category} className="flex justify-between p-2.5 rounded bg-[var(--background)] border border-[var(--border)] text-xs font-mono">
                  <span className="text-rose-300">{c.category}</span>
                  <span className="font-bold">{c.count}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="glass-card p-6 space-y-4">
          <h3 className="text-base font-bold tracking-tight">Skills Observed in Failures</h3>
          {fa.repeated_failure_skills.length === 0 ? (
            <p className="text-xs font-mono text-[var(--muted)]">Zero failed skill runs recorded.</p>
          ) : (
            <div className="space-y-2">
              {fa.repeated_failure_skills.map((s) => (
                <div key={s.skill} className="flex justify-between p-2.5 rounded bg-[var(--background)] border border-[var(--border)] text-xs font-mono">
                  <span className="font-bold">{s.skill}</span>
                  <span className="text-[var(--muted)]">
                    {s.failures} fail / {s.retries} retry / {s.runs} runs
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="glass-card p-6 space-y-4">
          <h3 className="text-base font-bold tracking-tight">Model-Specific Failures</h3>
          {fa.model_failures.length === 0 ? (
            <p className="text-xs font-mono text-[var(--muted)]">No model failure records logged.</p>
          ) : (
            <div className="space-y-2">
              {fa.model_failures.map((m) => (
                <div key={m.model} className="p-2.5 rounded bg-[var(--background)] border border-[var(--border)] text-xs font-mono space-y-1">
                  <div className="flex justify-between">
                    <span className="font-bold truncate pr-2">{m.model}</span>
                    <span className="text-rose-300">{m.failures}</span>
                  </div>
                  <div className="text-[10px] text-[var(--faint)]">
                    {Object.entries(m.categories).map(([k, v]) => `${k}: ${v}`).join(', ')}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* 5.1 Retry Chains */}
      <div className="glass-card p-6 space-y-4">
        <div className="flex items-center gap-2">
          <RotateCcw className="w-4 h-4 text-[var(--primary)]" />
          <h3 className="text-base font-bold tracking-tight">Retry & Correction Chains</h3>
        </div>
        {data.retry_chains.length === 0 ? (
          <div className="p-6 text-center text-xs font-mono text-[var(--muted)] border border-dashed border-[var(--border)] rounded">
            No multi-attempt retry chains recorded yet. Retries are only logged when explicitly triggered under execution policy.
          </div>
        ) : (
          <div className="space-y-4">
            {data.retry_chains.map((chain) => (
              <div key={chain.root_execution_id} className="p-4 rounded bg-[var(--background)] border border-[var(--border)] space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-bold text-sm">{chain.mission_name}</span>
                    <span className="text-xs font-mono text-[var(--muted)] ml-3">
                      {chain.root_execution_id} • {chain.attempts_count} attempts
                    </span>
                  </div>
                  <div className="flex gap-2">
                    <StatusBadge status={chain.final_status} label={`FINAL: ${chain.final_status}`} />
                    <StatusBadge status={chain.final_validation_status} label={`VAL: ${chain.final_validation_status}`} />
                  </div>
                </div>
                <div className="space-y-2">
                  {chain.attempts.map((a) => (
                    <div key={a.execution_id} className="text-xs font-mono p-2.5 rounded bg-[var(--surface)] border border-[var(--border)] flex flex-col gap-1">
                      <div className="flex items-center justify-between">
                        <span>Attempt #{a.attempt_number} ({a.execution_id})</span>
                        <span>{a.status} / VAL:{a.validation_status}</span>
                      </div>
                      {a.failure_reason && <div className="text-rose-300">Failure: {a.failure_reason}</div>}
                      {a.correction_instruction && <div className="text-sky-300">Correction: {a.correction_instruction}</div>}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 5.3 Human-Approved Improvement Log */}
      <div className="glass-card p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-bold tracking-tight flex items-center gap-2">
              <Wrench className="w-4 h-4 text-[var(--primary)]" />
              Structured Improvement Log (Human-Approved Gate)
            </h3>
            <p className="text-xs font-mono text-[var(--muted)] mt-0.5">
              Observation → Evidence → Proposed Improvement → Human Approval → Measured Result. Agents cannot auto-approve skill/rule edits.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <label className="text-[10px] font-mono text-[var(--muted)]">
              Reviewer:
              <input
                type="text"
                value={reviewerName}
                onChange={(e) => setReviewerName(e.target.value)}
                className="ml-2 px-2 py-1 rounded bg-[var(--background)] border border-[var(--border)] text-xs text-[var(--foreground)] w-28"
              />
            </label>
            <button
              onClick={() => setShowForm(!showForm)}
              className="px-4 py-2 rounded bg-[var(--primary)] text-black text-xs font-bold uppercase tracking-widest flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Propose Change
            </button>
          </div>
        </div>

        {showForm && (
          <form onSubmit={submitProposal} className="p-4 rounded bg-[var(--background)] border border-[var(--border)] space-y-3 text-xs font-mono">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <input
                required
                placeholder="Observation (what was identified)"
                value={observation}
                onChange={(e) => setObservation(e.target.value)}
                className="p-2.5 rounded bg-[var(--surface)] border border-[var(--border)] text-[var(--foreground)]"
              />
              <input
                required
                placeholder="Evidence (execution ID, metric, log citation)"
                value={evidence}
                onChange={(e) => setEvidence(e.target.value)}
                className="p-2.5 rounded bg-[var(--surface)] border border-[var(--border)] text-[var(--foreground)]"
              />
              <input
                required
                placeholder="Proposed improvement"
                value={proposedChange}
                onChange={(e) => setProposedChange(e.target.value)}
                className="p-2.5 rounded bg-[var(--surface)] border border-[var(--border)] text-[var(--foreground)]"
              />
              <div className="flex gap-2">
                <select
                  aria-label="Target scope"
                  value={targetScope}
                  onChange={(e) => setTargetScope(e.target.value)}
                  className="p-2.5 rounded bg-[var(--surface)] border border-[var(--border)] text-[var(--foreground)]"
                >
                  <option value="pipeline">pipeline</option>
                  <option value="skill">skill</option>
                  <option value="rule">rule</option>
                  <option value="config">config</option>
                  <option value="dashboard">dashboard</option>
                </select>
                <input
                  placeholder="Baseline metric (optional)"
                  value={baselineMetric}
                  onChange={(e) => setBaselineMetric(e.target.value)}
                  className="flex-1 p-2.5 rounded bg-[var(--surface)] border border-[var(--border)] text-[var(--foreground)]"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={busyId === 'new'}
              className="px-4 py-2 rounded bg-emerald-500 text-black font-bold uppercase cursor-pointer"
            >
              Submit as PENDING_APPROVAL
            </button>
          </form>
        )}

        {data.improvement_log.length === 0 ? (
          <div className="p-6 text-center text-xs font-mono text-[var(--muted)] border border-dashed border-[var(--border)] rounded">
            No improvement proposals logged yet.
          </div>
        ) : (
          <div className="space-y-4">
            {data.improvement_log.map((imp) => (
              <div key={imp.id} className="p-4 rounded bg-[var(--background)] border border-[var(--border)] space-y-3 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="font-mono">
                    <span className="text-[var(--primary)] font-bold">{imp.id}</span>
                    <span className="text-[var(--muted)] ml-2 uppercase">[{imp.target_scope}]</span>
                    {imp.created_at_iso && <span className="text-[var(--faint)] ml-2">{imp.created_at_iso}</span>}
                  </div>
                  <StatusBadge
                    status={
                      imp.approval_status === 'APPLIED' || imp.approval_status === 'APPROVED'
                        ? 'PASS'
                        : imp.approval_status === 'REJECTED'
                          ? 'FAIL'
                          : 'QUEUED'
                    }
                    label={imp.approval_status}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3 font-mono">
                  <div className="p-2.5 rounded bg-[var(--surface)] border border-[var(--border)]">
                    <div className="text-[10px] text-[var(--muted)]">1. OBSERVATION</div>
                    <div className="mt-1">{imp.observation}</div>
                  </div>
                  <div className="p-2.5 rounded bg-[var(--surface)] border border-[var(--border)]">
                    <div className="text-[10px] text-[var(--muted)]">2. EVIDENCE</div>
                    <div className="mt-1">{imp.evidence}</div>
                  </div>
                  <div className="p-2.5 rounded bg-[var(--surface)] border border-[var(--border)]">
                    <div className="text-[10px] text-[var(--muted)]">3. PROPOSED</div>
                    <div className="mt-1">{imp.proposed_change}</div>
                  </div>
                  <div className="p-2.5 rounded bg-[var(--surface)] border border-[var(--border)]">
                    <div className="text-[10px] text-[var(--muted)]">4. APPROVAL</div>
                    <div className="mt-1">
                      {imp.approved_by ? `${imp.approval_status} by ${imp.approved_by}` : 'Awaiting human sign-off'}
                    </div>
                  </div>
                  <div className="p-2.5 rounded bg-[var(--surface)] border border-[var(--border)]">
                    <div className="text-[10px] text-[var(--muted)]">5. MEASURED RESULT</div>
                    <div className="mt-1">{imp.measured_result || 'Not yet measured'}</div>
                  </div>
                </div>

                {imp.approval_status === 'PENDING_APPROVAL' && (
                  <div className="flex gap-2">
                    <button
                      disabled={busyId === imp.id}
                      onClick={() => reviewProposal(imp.id, 'approve_improvement')}
                      className="px-3 py-1.5 rounded bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 font-mono font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" /> Approve
                    </button>
                    <button
                      disabled={busyId === imp.id}
                      onClick={() => reviewProposal(imp.id, 'reject_improvement')}
                      className="px-3 py-1.5 rounded bg-rose-500/20 border border-rose-500/40 text-rose-300 font-mono font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <XCircle className="w-3.5 h-3.5" /> Reject
                    </button>
                  </div>
                )}

                {imp.approval_status === 'APPROVED' && !imp.measured_result && (
                  <div className="flex gap-2 items-center">
                    <input
                      type="text"
                      placeholder="Record measured post-change outcome..."
                      value={measureText[imp.id] || ''}
                      onChange={(e) => setMeasureText({ ...measureText, [imp.id]: e.target.value })}
                      className="flex-1 p-2 rounded bg-[var(--surface)] border border-[var(--border)] font-mono text-xs"
                    />
                    <button
                      disabled={busyId === imp.id}
                      onClick={() => submitMeasuredResult(imp.id)}
                      className="px-3 py-2 rounded bg-[var(--primary)] text-black font-mono font-bold cursor-pointer"
                    >
                      Record Result
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function SummaryTile({ label, value, sub }: { label: string; value: string; sub: string }) {
  return (
    <div className="glass-card p-5 space-y-1.5">
      <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--muted)]">{label}</span>
      <div className="text-2xl font-bold font-mono">{value}</div>
      <div className="text-[11px] font-mono text-[var(--muted)]">{sub}</div>
    </div>
  );
}
