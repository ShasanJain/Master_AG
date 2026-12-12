import { NextResponse } from 'next/server';
import { runPythonJson } from '@/lib/python';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const results = await runPythonJson<Record<string, unknown>>('run_diagnostics.py', [], {
      timeoutMs: 20000,
    });
    return NextResponse.json(results);
  } catch (error) {
    console.error('Diagnostics error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Diagnostics check failed' },
      { status: 500 }
    );
  }
}
