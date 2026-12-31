import fs from 'fs';
import os from 'os';
import path from 'path';
import { NextResponse } from 'next/server';
import { runPythonJson } from '@/lib/python';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const data = await runPythonJson('web_studio_engine.py', ['catalog'], { timeoutMs: 30000 });
    return NextResponse.json(data);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to load Web Studio catalog';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  let tmpFile: string | null = null;
  try {
    const body = await req.json();
    const action = typeof body?.action === 'string' ? body.action : 'generate';

    if (action === 'qa') {
      const targetDir = typeof body?.dir === 'string' ? body.dir.trim() : '';
      if (!targetDir) {
        return NextResponse.json({ error: 'Missing dir for QA action' }, { status: 400 });
      }
      const qaResult = await runPythonJson('web_studio_engine.py', ['qa', '--dir', targetDir], {
        timeoutMs: 120000,
      });
      return NextResponse.json(qaResult);
    }

    if (action === 'jury') {
      const targetDir = typeof body?.dir === 'string' ? body.dir.trim() : '';
      if (!targetDir) {
        return NextResponse.json({ error: 'Missing dir for Jury action' }, { status: 400 });
      }
      const juryResult = await runPythonJson('web_studio_engine.py', ['jury', '--dir', targetDir], {
        timeoutMs: 240000,
      });
      return NextResponse.json(juryResult);
    }

    tmpFile = path.join(os.tmpdir(), `webstudio-${Date.now()}-${Math.random().toString(36).slice(2)}.json`);
    fs.writeFileSync(tmpFile, JSON.stringify(body), 'utf-8');
    const result = await runPythonJson('web_studio_engine.py', ['generate', '--input-file', tmpFile], {
      timeoutMs: 180000,
    });
    return NextResponse.json(result);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Web Studio action failed';
    return NextResponse.json({ error: message }, { status: 500 });
  } finally {
    if (tmpFile && fs.existsSync(tmpFile)) {
      try {
        fs.unlinkSync(tmpFile);
      } catch {
        // Ignore cleanup failure on Windows temp locks
      }
    }
  }
}
