import { NextResponse } from 'next/server';
import { runPythonJson } from '@/lib/python';

export async function POST(req: Request) {
  try {
    const { title, desc } = await req.json();
    if (!title || !desc || typeof title !== 'string' || typeof desc !== 'string') {
      return NextResponse.json({ error: 'Missing title or desc' }, { status: 400 });
    }

    const councilData = await runPythonJson<Record<string, unknown>>(
      'council_engine.py',
      ['--council-title', title.slice(0, 300), '--council-desc', desc.slice(0, 4000)],
      { timeoutMs: 120000, maxBufferBytes: 1024 * 1024 * 10 }
    );
    return NextResponse.json(councilData);
  } catch (err) {
    console.error('Council Engine Error:', err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to run council' },
      { status: 500 }
    );
  }
}
