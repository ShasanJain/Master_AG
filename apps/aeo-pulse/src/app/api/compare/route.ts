import { NextResponse } from 'next/server';
import { type CompareReport, callPythonApi, runEngineCli } from '@/lib/engine';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const primaryUrl = typeof body?.primaryUrl === 'string' ? body.primaryUrl.trim() : '';
    const competitorUrl = typeof body?.competitorUrl === 'string' ? body.competitorUrl.trim() : '';
    const checkCwv = Boolean(body?.checkCwv);

    if (!primaryUrl || !competitorUrl) {
      return NextResponse.json(
        { error: 'Both primaryUrl and competitorUrl are required' },
        { status: 400 }
      );
    }

    const fromApi = await callPythonApi<CompareReport>('/compare', 'POST', {
      primary_url: primaryUrl,
      competitor_url: competitorUrl,
      check_cwv: checkCwv,
    }).catch(() => null);

    if (fromApi) {
      return NextResponse.json({ success: true, mode: 'fastapi', comparison: fromApi });
    }

    const args = ['compare', '--primary', primaryUrl, '--competitor', competitorUrl];
    if (checkCwv) args.push('--cwv');
    const comparison = await runEngineCli<CompareReport>(args, 60000);
    return NextResponse.json({ success: true, mode: 'python-cli', comparison });
  } catch (error) {
    const msg = error instanceof Error ? error.message : 'Comparison failed';
    const isClientErr = /blocked|scheme|hostname|private|required|dns/i.test(msg);
    return NextResponse.json({ error: msg }, { status: isClientErr ? 400 : 500 });
  }
}
