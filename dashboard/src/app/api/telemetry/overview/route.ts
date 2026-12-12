import { NextRequest } from 'next/server';
import { runPythonJson, telemetryError, telemetrySuccess } from '@/lib/python';

export const dynamic = 'force-dynamic';

const VALID_RANGES = new Set(['24h', '7d', '30d', 'all']);

export async function GET(req: NextRequest) {
  const rawRange = req.nextUrl.searchParams.get('range') || '7d';
  const range = VALID_RANGES.has(rawRange) ? rawRange : '7d';
  const sources = [
    'tokens.db',
    'openmemory.db',
    'data/mission_logs.json',
    'dashboard/data/mission_logs.json',
    'pieces/*',
    'execution/system_metrics.py',
  ];

  try {
    const data = await runPythonJson<{
      executions?: { total?: number };
      tokens?: { total_records?: number };
    }>('telemetry_engine.py', ['--endpoint', 'overview', '--range', range], { timeoutMs: 15000 });

    const hasExecs = (data.executions?.total ?? 0) > 0;
    const hasTokens = (data.tokens?.total_records ?? 0) > 0;
    const availability = hasExecs || hasTokens ? 'available' : 'partial';

    return telemetrySuccess(data, sources, availability);
  } catch (error) {
    return telemetryError(sources, error, 500, 'error');
  }
}
