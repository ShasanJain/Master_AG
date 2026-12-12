import { NextRequest, NextResponse } from 'next/server';
import { runPythonJson } from '@/lib/python';

let cachedLogs: unknown = null;
let lastFetchedLogsTime = 0;
let cachedKey = '';
const CACHE_LOGS_TTL_MS = 2000;

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const range = sp.get('range') || 'all';
  const status = sp.get('status')?.trim();
  const agent = sp.get('agent')?.trim();
  const skill = sp.get('skill')?.trim();
  const search = sp.get('search')?.trim();
  const cacheKey = `${range}|${status || ''}|${agent || ''}|${skill || ''}|${search || ''}`;

  const now = Date.now();
  if (cachedLogs && cachedKey === cacheKey && now - lastFetchedLogsTime < CACHE_LOGS_TTL_MS) {
    return NextResponse.json(cachedLogs);
  }

  const args = ['--mode', 'read', '--range', ['24h', '7d', '30d', 'all'].includes(range) ? range : 'all'];
  if (status) args.push('--status', status);
  if (agent) args.push('--agent', agent);
  if (skill) args.push('--skill', skill);
  if (search) args.push('--search', search);

  try {
    const logs = await runPythonJson('log_manager.py', args, { timeoutMs: 10000 });
    cachedLogs = logs;
    cachedKey = cacheKey;
    lastFetchedLogsTime = now;
    return NextResponse.json(logs);
  } catch (error) {
    console.error('Log Manager Read Error:', error);
    return NextResponse.json({ error: 'Failed to read logs via Python' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const newLog = await request.json();
    const logEntry = await runPythonJson<{ error?: string }>(
      'log_manager.py',
      ['--mode', 'write', '--payload', JSON.stringify(newLog)],
      { timeoutMs: 10000 }
    );
    if (logEntry.error) {
      return NextResponse.json({ error: logEntry.error }, { status: 500 });
    }
    cachedLogs = null;
    return NextResponse.json(logEntry);
  } catch (error) {
    console.error('Log Manager Write Error:', error);
    return NextResponse.json({ error: 'Failed to process request' }, { status: 500 });
  }
}
