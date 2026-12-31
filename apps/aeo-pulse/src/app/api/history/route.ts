import { NextResponse } from 'next/server';
import { type AuditReport, type HistorySummary, callPythonApi, runEngineCli } from '@/lib/engine';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const idParam = searchParams.get('id');
    const limitParam = Number(searchParams.get('limit') || '30');
    const limit = Number.isFinite(limitParam) && limitParam > 0 ? Math.min(100, limitParam) : 30;

    if (idParam) {
      const id = Number(idParam);
      if (!Number.isInteger(id) || id <= 0) {
        return NextResponse.json({ error: 'Invalid audit id' }, { status: 400 });
      }
      const fromApi = await callPythonApi<AuditReport>(`/history/${id}`, 'GET').catch(() => null);
      const report = fromApi ?? (await runEngineCli<AuditReport>(['history', '--id', String(id)]));
      return NextResponse.json({ success: true, report });
    }

    const fromApi = await callPythonApi<{ items: HistorySummary[] }>(`/history?limit=${limit}`, 'GET').catch(() => null);
    const data = fromApi ?? (await runEngineCli<{ items: HistorySummary[] }>(['history', '--limit', String(limit)]));
    return NextResponse.json({ success: true, items: data.items });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to load history' },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const id = Number(searchParams.get('id'));
    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json({ error: 'Valid positive id required' }, { status: 400 });
    }
    const fromApi = await callPythonApi<{ deleted: number }>(`/history/${id}`, 'DELETE').catch(() => null);
    if (fromApi) {
      return NextResponse.json({ success: true, deleted: fromApi.deleted });
    }
    const res = await runEngineCli<{ deleted: number; ok: boolean }>(['history', '--delete-id', String(id)]);
    return NextResponse.json({ success: res.ok, deleted: res.deleted });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to delete audit' },
      { status: 500 }
    );
  }
}
