import { NextResponse } from 'next/server';
import { runPythonJson } from '@/lib/python';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const result = await runPythonJson<{ output: string }>('log_manager.py', ['--mode', 'terminal'], {
      timeoutMs: 10000,
    });
    return NextResponse.json(result);
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    console.error('Terminal Manager Error:', msg);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
