import { NextResponse } from 'next/server';
import { runPythonJson } from '@/lib/python';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const data = await runPythonJson('token_tracker.py', ['--json'], { timeoutMs: 10000 });
    return NextResponse.json(data);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error('Token API Error:', message);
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
