import { NextRequest } from 'next/server';
import { runPythonJson, telemetryError, telemetrySuccess } from '@/lib/python';

export const dynamic = 'force-dynamic';

const VALID_RANGES = new Set(['24h', '7d', '30d', 'all']);

export async function GET(req: NextRequest) {
  const rawRange = req.nextUrl.searchParams.get('range') || 'all';
  const range = VALID_RANGES.has(rawRange) ? rawRange : 'all';
  const sources = ['data/mission_logs.json', 'dashboard/data/mission_logs.json'];

  try {
    const data = await runPythonJson<{ total?: number; canonical_exists?: boolean }>(
      'telemetry_engine.py',
      ['--endpoint', 'executions', '--range', range],
      { timeoutMs: 10000 }
    );
    const total = data.total ?? 0;
    const availability = total > 0 ? (data.canonical_exists ? 'available' : 'partial') : 'empty';
    return telemetrySuccess(data, sources, availability);
  } catch (error) {
    return telemetryError(sources, error, 500, 'error');
  }
}
