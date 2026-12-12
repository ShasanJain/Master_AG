import { NextResponse } from 'next/server';
import { runPythonText } from '@/lib/python';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const { stdout } = await runPythonText('execution/get_neural_map.py', [], {
      timeoutMs: 25000,
      maxBufferBytes: 10 * 1024 * 1024,
    });
    const idx = stdout.indexOf('{');
    if (idx === -1) {
      return NextResponse.json({ error: 'Neural map output missing JSON payload' }, { status: 500 });
    }
    const graph = JSON.parse(stdout.slice(idx));
    return NextResponse.json(graph);
  } catch (error) {
    console.error('Failed to generate neural map:', error);
    return NextResponse.json(
      {
        error: 'Failed to generate neural map',
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 }
    );
  }
}
