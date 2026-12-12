import { NextResponse } from 'next/server';
import { runPythonText } from '@/lib/python';

export async function GET() {
  try {
    const { stdout } = await runPythonText('ops/viral_scraper.py', ['--json'], {
      timeoutMs: 30000,
    });
    const lines = stdout.trim().split('\n');
    const jsonLine = lines.findLast((l: string) => l.trim().startsWith('['));
    const topics = jsonLine ? JSON.parse(jsonLine) : [];
    return NextResponse.json({ topics });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch trending topics' },
      { status: 500 }
    );
  }
}
