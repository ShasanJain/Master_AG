import { NextResponse } from 'next/server';
import { runPythonJson } from '@/lib/python';

export async function POST(req: Request) {
  try {
    const { prompt } = await req.json();
    if (!prompt || typeof prompt !== 'string') {
      return NextResponse.json({ error: 'Missing prompt' }, { status: 400 });
    }

    const missionData = await runPythonJson<Record<string, unknown>>(
      'council_engine.py',
      ['--draft', prompt.slice(0, 4000)],
      { timeoutMs: 90000, maxBufferBytes: 1024 * 1024 * 10 }
    );
    return NextResponse.json(missionData);
  } catch (err) {
    console.error('Draft Engine Error:', err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to draft mission' },
      { status: 500 }
    );
  }
}
