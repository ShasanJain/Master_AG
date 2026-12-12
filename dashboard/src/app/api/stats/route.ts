import { NextResponse } from 'next/server';
import { runPythonJson } from '@/lib/python';

export const dynamic = 'force-dynamic';

let cachedStats: unknown = null;
let lastFetchedTime = 0;
const CACHE_TTL_MS = 5000;

export async function GET() {
  const now = Date.now();
  if (cachedStats && now - lastFetchedTime < CACHE_TTL_MS) {
    return NextResponse.json(cachedStats);
  }

  try {
    const stats = await runPythonJson('stats_engine.py', ['--json'], { timeoutMs: 10000 });
    cachedStats = stats;
    lastFetchedTime = now;
    return NextResponse.json(stats);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error('Stats Engine Error:', message);
    return NextResponse.json(
      {
        error: message,
        availability: 'error',
        lastUpdated: new Date().toISOString(),
      },
      { status: 500 }
    );
  }
}
