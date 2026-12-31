import { NextResponse } from 'next/server';
import { runPythonJson } from '@/lib/python';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const prompt = typeof body?.prompt === 'string' ? body.prompt.trim() : '';
    const title = typeof body?.title === 'string' ? body.title.trim() : '';
    const desc = typeof body?.desc === 'string' ? body.desc.trim() : '';

    if (!prompt && !title && !desc) {
      return NextResponse.json({ error: 'Missing title, description, or prompt' }, { status: 400 });
    }

    const args: string[] = [];
    if (prompt) args.push('--draft', prompt.slice(0, 4000));
    if (title) args.push('--title', title.slice(0, 300));
    if (desc) args.push('--desc', desc.slice(0, 4000));

    const missionData = await runPythonJson<Record<string, unknown>>(
      'council_engine.py',
      args,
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
