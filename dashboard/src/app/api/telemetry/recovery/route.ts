import { NextRequest } from 'next/server';
import { runPythonJson, telemetryError, telemetrySuccess } from '@/lib/python';

export const dynamic = 'force-dynamic';

const SOURCE = 'tokens.db (execution/recovery_engine.py)';

export async function GET() {
  try {
    const data = await runPythonJson<{
      failure_analysis?: { total_failures_recorded?: number };
      retry_chains?: unknown[];
      improvement_log?: unknown[];
    }>('recovery_engine.py', ['--mode', 'read'], { timeoutMs: 10000 });

    const hasAny =
      (data.failure_analysis?.total_failures_recorded ?? 0) > 0 ||
      (data.retry_chains?.length ?? 0) > 0 ||
      (data.improvement_log?.length ?? 0) > 0;

    return telemetrySuccess(data, SOURCE, hasAny ? 'available' : 'empty');
  } catch (error) {
    return telemetryError(SOURCE, error, 500, 'error');
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as Record<string, unknown>;
    const action = String(body.action || '');

    if (action === 'propose_improvement') {
      const payload = {
        observation: String(body.observation || ''),
        evidence: String(body.evidence || ''),
        proposed_change: String(body.proposed_change || ''),
        target_scope: String(body.target_scope || 'pipeline'),
        target_path: body.target_path ? String(body.target_path) : null,
        baseline_metric: body.baseline_metric ? String(body.baseline_metric) : null,
        linked_execution_id: body.linked_execution_id ? String(body.linked_execution_id) : null,
      };
      if (!payload.observation || !payload.evidence || !payload.proposed_change) {
        return telemetryError(SOURCE, 'observation, evidence, and proposed_change are required', 400, 'error');
      }
      const created = await runPythonJson('recovery_engine.py', [
        '--mode',
        'propose',
        '--payload',
        JSON.stringify(payload),
      ]);
      return telemetrySuccess(created, SOURCE, 'available', 201);
    }

    if (action === 'approve_improvement' || action === 'reject_improvement') {
      const proposalId = String(body.proposal_id || '');
      const reviewer = String(body.approved_by || '').trim();
      const decision = action === 'approve_improvement' ? 'approve' : 'reject';
      if (!proposalId || !reviewer || ['auto', 'agent', 'ai', 'system'].includes(reviewer.toLowerCase())) {
        return telemetryError(SOURCE, 'Valid proposal_id and non-automated human reviewer required', 400, 'error');
      }
      const updated = await runPythonJson('recovery_engine.py', [
        '--mode',
        'review',
        '--payload',
        JSON.stringify({
          proposal_id: proposalId,
          decision,
          approved_by: reviewer,
          approved_action: body.approved_action ? String(body.approved_action) : null,
        }),
      ]);
      return telemetrySuccess(updated, SOURCE, 'available');
    }

    if (action === 'record_result') {
      const proposalId = String(body.proposal_id || '');
      const measuredResult = String(body.measured_result || '');
      if (!proposalId || !measuredResult) {
        return telemetryError(SOURCE, 'proposal_id and measured_result are required', 400, 'error');
      }
      const updated = await runPythonJson('recovery_engine.py', [
        '--mode',
        'measure',
        '--payload',
        JSON.stringify({
          proposal_id: proposalId,
          measured_result: measuredResult,
          post_metric: body.post_metric ? String(body.post_metric) : null,
          mark_applied: body.mark_applied !== false,
        }),
      ]);
      return telemetrySuccess(updated, SOURCE, 'available');
    }

    return telemetryError(SOURCE, `Unsupported recovery action: ${action}`, 400, 'error');
  } catch (error) {
    return telemetryError(SOURCE, error, 500, 'error');
  }
}
