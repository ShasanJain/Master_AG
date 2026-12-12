import { NextResponse } from 'next/server';
import { resolveWorkspacePath, runPythonText } from '@/lib/python';

export async function POST(request: Request) {
  try {
    const { filePath, rotate, brightness } = await request.json();

    if (!filePath || typeof filePath !== 'string') {
      return NextResponse.json({ error: 'File path is required' }, { status: 400 });
    }

    let safePath: string;
    try {
      safePath = resolveWorkspacePath(filePath, ['scratch', 'output', 'pieces', 'dashboard/public']);
    } catch (e) {
      return NextResponse.json(
        { error: e instanceof Error ? e.message : 'Invalid file path' },
        { status: 400 }
      );
    }

    const numRotate = Number(rotate ?? 0);
    const numBrightness = Number(brightness ?? 1.0);
    if (!Number.isFinite(numRotate) || numRotate < -360 || numRotate > 360) {
      return NextResponse.json({ error: 'rotate must be between -360 and 360' }, { status: 400 });
    }
    if (!Number.isFinite(numBrightness) || numBrightness < 0.1 || numBrightness > 5.0) {
      return NextResponse.json({ error: 'brightness must be between 0.1 and 5.0' }, { status: 400 });
    }

    const { stdout } = await runPythonText(
      'execution/process_media.py',
      ['--file', safePath, '--rotate', String(numRotate), '--brightness', String(numBrightness)],
      { timeoutMs: 120000 }
    );
    return NextResponse.json({ success: true, logs: stdout });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Media processing failed' },
      { status: 500 }
    );
  }
}
