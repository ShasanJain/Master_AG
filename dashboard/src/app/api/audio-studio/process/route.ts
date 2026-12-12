import { NextResponse } from 'next/server';
import path from 'path';
import fs from 'fs';
import {
  isSafeExternalHttpUrl,
  resolveWorkspacePath,
  resolveWorkspaceRoot,
  runPythonText,
} from '@/lib/python';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { inputFile, volumeChange } = body;

    if (!inputFile || typeof inputFile !== 'string') {
      return NextResponse.json({ error: 'Input file is required' }, { status: 400 });
    }

    const numericVolume = Number(volumeChange ?? 0);
    if (!Number.isFinite(numericVolume) || numericVolume < -60 || numericVolume > 60) {
      return NextResponse.json({ error: 'volumeChange must be between -60 and 60' }, { status: 400 });
    }

    const cwd = resolveWorkspaceRoot();
    const scratchDir = path.join(cwd, 'scratch');
    if (!fs.existsSync(scratchDir)) {
      fs.mkdirSync(scratchDir, { recursive: true });
    }

    let inputPath: string;
    if (inputFile.startsWith('http://') || inputFile.startsWith('https://')) {
      if (!isSafeExternalHttpUrl(inputFile)) {
        return NextResponse.json(
          { error: 'Blocked unsafe or local URL for audio download' },
          { status: 400 }
        );
      }
      const tempFilename = `download_${Date.now()}.mp3`;
      const tempPath = path.join(scratchDir, tempFilename);
      const res = await fetch(inputFile, { signal: AbortSignal.timeout(20000) });
      if (!res.ok) throw new Error(`Failed to download URL: ${res.statusText}`);
      const arrayBuffer = await res.arrayBuffer();
      if (arrayBuffer.byteLength > 50 * 1024 * 1024) {
        return NextResponse.json({ error: 'Remote audio exceeds 50MB limit' }, { status: 400 });
      }
      fs.writeFileSync(tempPath, Buffer.from(arrayBuffer));
      inputPath = tempPath;
    } else {
      try {
        inputPath = resolveWorkspacePath(inputFile, ['scratch', 'output', 'pieces', 'dashboard/public']);
      } catch (e) {
        return NextResponse.json(
          { error: e instanceof Error ? e.message : 'Invalid input path' },
          { status: 400 }
        );
      }
    }

    const outputFile = path.join(scratchDir, `processed_${Date.now()}.wav`);

    const { stdout } = await runPythonText(
      'execution/audio_engine.py',
      ['--input', inputPath, '--output', outputFile, '--volume', String(numericVolume)],
      { timeoutMs: 120000 }
    );

    try {
      const result = JSON.parse(stdout);
      return NextResponse.json({ success: true, result: { ...result, output_file: outputFile } });
    } catch {
      return NextResponse.json(
        { error: 'Invalid response from audio engine', details: stdout },
        { status: 500 }
      );
    }
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Audio processing failed' },
      { status: 500 }
    );
  }
}
