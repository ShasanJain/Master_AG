import { NextResponse } from 'next/server';
import { type AuditReport, callPythonApi, runEngineCli } from '@/lib/engine';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const rawUrl = typeof body?.url === 'string' ? body.url.trim() : '';
    const checkCwv = Boolean(body?.checkCwv);

    if (!rawUrl) {
      return NextResponse.json({ error: 'Target URL is required' }, { status: 400 });
    }

    const fromApi = await callPythonApi<AuditReport>('/audit', 'POST', {
      url: rawUrl,
      check_cwv: checkCwv,
      check_links: true,
      save: true,
    }).catch(() => null);

    if (fromApi) {
      return NextResponse.json({ success: true, mode: 'fastapi', report: fromApi });
    }

    const args = ['audit', '--url', rawUrl];
    if (checkCwv) args.push('--cwv');
    const report = await runEngineCli<AuditReport>(args);
    return NextResponse.json({ success: true, mode: 'python-cli', report });
  } catch (error) {
    const msg = error instanceof Error ? error.message : 'Audit failed';
    const isClientErr = /blocked|scheme|hostname|private|required|dns/i.test(msg);
    return NextResponse.json({ error: msg }, { status: isClientErr ? 400 : 500 });
  }
}
