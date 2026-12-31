import { NextResponse } from 'next/server';
import { callPythonApi, runEngineCli } from '@/lib/engine';

export async function GET() {
  try {
    const apiHealth = await callPythonApi<{ status: string }>('/health', 'GET').catch(() => null);
    if (apiHealth) {
      return NextResponse.json({ ...apiHealth, status: apiHealth.status || 'ok', mode: 'fastapi' });
    }
    const cliHist = await runEngineCli<{ items: unknown[] }>(['history', '--limit', '1']);
    return NextResponse.json({ status: 'ok', mode: 'python-cli', stored_sample: cliHist.items.length });
  } catch (error) {
    return NextResponse.json(
      { status: 'error', error: error instanceof Error ? error.message : 'Health check failed' },
      { status: 500 }
    );
  }
}
