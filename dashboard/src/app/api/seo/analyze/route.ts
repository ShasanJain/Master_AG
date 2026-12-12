import { NextResponse } from 'next/server';
import { isSafeExternalHttpUrl, runPythonText } from '@/lib/python';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { url } = body;

    if (!url || typeof url !== 'string') {
      return NextResponse.json({ error: 'URL is required' }, { status: 400 });
    }
    if (!isSafeExternalHttpUrl(url)) {
      return NextResponse.json(
        { error: 'URL must be a public http:// or https:// address' },
        { status: 400 }
      );
    }

    const { stdout } = await runPythonText('execution/seo_analyzer.py', ['--url', url], {
      timeoutMs: 60000,
    });

    try {
      const result = JSON.parse(stdout);
      return NextResponse.json({ success: true, result });
    } catch {
      return NextResponse.json(
        { error: 'Invalid response from execution engine', details: stdout },
        { status: 500 }
      );
    }
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'SEO analysis failed' },
      { status: 500 }
    );
  }
}
