import { NextResponse } from 'next/server';
import { runPythonJson } from '@/lib/python';

export const dynamic = 'force-dynamic';

export async function GET(request: Request): Promise<Response> {
  const { searchParams } = new URL(request.url);
  const action = searchParams.get('action') || 'full';
  const ticker = searchParams.get('ticker') || 'SPY';

  try {
    const payload = await runPythonJson(
      'fincept_bridge.py',
      ['--action', action, '--ticker', ticker],
      { timeoutMs: 15000 }
    );
    return NextResponse.json(payload);
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
