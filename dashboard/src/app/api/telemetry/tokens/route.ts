import { NextRequest } from 'next/server';
import { runPythonJson, telemetryError, telemetrySuccess } from '@/lib/python';

export const dynamic = 'force-dynamic';

const VALID_RANGES = new Set(['24h', '7d', '30d', 'all']);

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const rawRange = sp.get('range') || '7d';
  const range = VALID_RANGES.has(rawRange) ? rawRange : '7d';
  const model = sp.get('model')?.trim();
  const mission = sp.get('mission')?.trim();
  const includeMock = sp.get('includeMock') === 'true';

  const args = ['--telemetry', '--range', range];
  if (model) args.push('--model', model);
  if (mission) args.push('--mission', mission);
  if (includeMock) args.push('--include-mock');

  const source = 'tokens.db (execution/token_tracker.py)';
  try {
    const data = await runPythonJson<{ summary?: { total_records?: number } }>(
      'token_tracker.py',
      args,
      { timeoutMs: 10000 }
    );
    const totalRecords = data.summary?.total_records ?? 0;
    return telemetrySuccess(data, source, totalRecords > 0 ? 'available' : 'empty');
  } catch (error) {
    return telemetryError(source, error, 500, 'error');
  }
}
